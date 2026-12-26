import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { adminRequestOrigin, getPortfolioAdmin } from "../../../../lib/portfolio-admin";

export const dynamic = "force-dynamic";

function isPrivateIp(address: string) {
  if (isIP(address) === 4) {
    const [a, b] = address.split(".").map(Number);
    return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
  }
  const lower = address.toLowerCase();
  return lower === "::1" || lower === "::" || lower.startsWith("fc") || lower.startsWith("fd") || lower.startsWith("fe80:") || lower.startsWith("::ffff:127.") || lower.startsWith("::ffff:10.") || lower.startsWith("::ffff:192.168.");
}

async function assertPublicHttpsUrl(raw: string) {
  let parsed: URL;
  try { parsed = new URL(raw); }
  catch { return null; }
  if (parsed.protocol !== "https:") return null;
  const host = parsed.hostname.toLowerCase();
  if (!host || host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) return null;
  if (isIP(host)) return isPrivateIp(host) ? null : parsed;
  try {
    const records = await lookup(host, { all: true });
    if (!records.length || records.some(record => isPrivateIp(record.address))) return null;
  } catch {
    return null;
  }
  return parsed;
}

function decodeHtml(value: string) {
  return value
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, "\"")
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function readAttr(tag: string, name: string) {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return decodeHtml(match?.[1] ?? match?.[2] ?? match?.[3] ?? "");
}

function extractMeta(html: string, baseUrl: URL) {
  const metas = html.match(/<meta\b[^>]*>/gi) ?? [];
  const byKey = new Map<string, string>();
  for (const tag of metas) {
    const key = (readAttr(tag, "property") || readAttr(tag, "name")).toLowerCase();
    const content = readAttr(tag, "content");
    if (key && content && !byKey.has(key)) byKey.set(key, content);
  }

  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const title = (byKey.get("og:title") || byKey.get("twitter:title") || decodeHtml(titleMatch?.[1] ?? "")).slice(0, 120);
  const description = (byKey.get("og:description") || byKey.get("twitter:description") || byKey.get("description") || "").slice(0, 320);

  let image = byKey.get("og:image") || byKey.get("twitter:image") || "";
  if (!image) {
    const links = html.match(/<link\b[^>]*>/gi) ?? [];
    for (const tag of links) {
      const rel = readAttr(tag, "rel").toLowerCase();
      if (rel.includes("icon")) {
        image = readAttr(tag, "href");
        if (image) break;
      }
    }
  }
  if (image) {
    try {
      const resolved = new URL(image, baseUrl);
      image = resolved.protocol === "https:" ? resolved.toString().slice(0, 1000) : "";
    } catch {
      image = "";
    }
  }
  return { title, description, image };
}

export async function POST(request: Request) {
  try {
    if (!adminRequestOrigin(request)) return Response.json({ error: "Open Studio Admin directly and try again." }, { status: 403 });
    if (!await getPortfolioAdmin()) return Response.json({ error: "Studio administrator access is required." }, { status: 403 });
    const body = await request.json().catch(() => null) as { url?: unknown } | null;
    const rawUrl = typeof body?.url === "string" ? body.url.trim() : "";
    const target = await assertPublicHttpsUrl(rawUrl);
    if (!target) return Response.json({ error: "Enter a valid public HTTPS URL." }, { status: 400 });

    let currentUrl = target;
    let response: Response | null = null;
    for (let hop = 0; hop < 4; hop++) {
      response = await fetch(currentUrl, {
        headers: { "User-Agent": "WhatsApp/2.23.24.81 A", Accept: "text/html,application/xhtml+xml" },
        redirect: "manual",
        signal: AbortSignal.timeout(5000),
      });
      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        if (!location) break;
        let nextRaw: string;
        try { nextRaw = new URL(location, currentUrl).toString(); }
        catch { break; }
        const nextTarget = await assertPublicHttpsUrl(nextRaw);
        if (!nextTarget) return Response.json({ error: "Enter a valid public HTTPS URL." }, { status: 400 });
        currentUrl = nextTarget;
        continue;
      }
      break;
    }
    if (!response || !response.ok) return Response.json({ error: "Could not read preview details from that page." }, { status: 422 });
    const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
    if (!contentType.includes("text/html") && !contentType.includes("application/xhtml+xml")) {
      return Response.json({ error: "That URL did not return an HTML page." }, { status: 422 });
    }

    const reader = response.body?.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    if (reader) {
      while (total < 512 * 1024) {
        const { done, value } = await reader.read();
        if (done || !value) break;
        chunks.push(value);
        total += value.byteLength;
      }
      await reader.cancel().catch(() => undefined);
    }
    const html = Buffer.concat(chunks).toString("utf8");
    return Response.json(extractMeta(html, currentUrl), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Preview fetch failed", error);
    return Response.json({ error: "Could not fetch page preview. You can enter the details manually." }, { status: 500 });
  }
}
