import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { getDb, isDuplicateKey } from "../../../db";
import { entries, siteContent } from "../../../db/schema";
import { entryKinds, type Entry } from "../../../lib/portfolio";
import { findEntry, parseContentValue } from "../../../lib/portfolio-data";
import { isBrandAsset, isUploadedCover } from "../../../lib/brand-assets";
import { CoverError, deleteCover, maxCoverBytes, saveCover } from "../../../lib/cover-media";
import { defaultContent, secureUrl, servicesSchema, studioSchema } from "../../../lib/studio-content";
import { adminRequestOrigin, getPortfolioAdmin } from "../../../lib/portfolio-admin";

export const dynamic = "force-dynamic";

const entryForm = z.object({
  id: z.string().trim().max(100),
  version: z.string().max(32),
  title: z.string().trim().min(1, "Enter a title.").max(120),
  kind: z.enum(entryKinds),
  category: z.string().trim().max(80),
  summary: z.string().trim().min(1, "Enter a short summary.").max(320),
  body: z.string().trim().max(24000),
  link: secureUrl,
  year: z.string().regex(/^(?:\d{4})?$/, "Enter a four-digit year."),
  credits: z.string().trim().max(180),
  status: z.enum(["draft", "published"]),
  clearCover: z.boolean(),
  brandAsset: z.string().refine(path => !path || isBrandAsset(path), "Choose an available brand image.").default(""),
}).refine(data => data.kind !== "blog" || data.status !== "published" || !!data.body, "Write your post before publishing.");

function failure(error: string, status: number) {
  return Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

function nextVersion(previous?: string) {
  const previousTimestamp = Date.parse(previous ?? "");
  return new Date(Math.max(Date.now(), (Number.isFinite(previousTimestamp) ? previousTimestamp : 0) + 1)).toISOString();
}

async function writeEntry(entry: Entry, prior?: Entry) {
  const db = getDb();
  if (prior?.updatedAt) {
    const [result] = await db.update(entries).set(entry)
      .where(and(eq(entries.id, prior.id), eq(entries.updatedAt, prior.updatedAt)));
    return result.affectedRows > 0;
  }
  try {
    await db.insert(entries).values(entry);
    return true;
  } catch (error) {
    if (isDuplicateKey(error)) return false;
    throw error;
  }
}

async function saveEntry(form: FormData) {
  const raw = Object.fromEntries(form);
  const parsed = entryForm.safeParse({ ...raw, clearCover: raw.clearCover === "yes" });
  if (!parsed.success) return failure(parsed.error.issues[0].message, 400);

  const { clearCover, brandAsset, id: existingId, version, ...fields } = parsed.data;
  const prior = existingId ? await findEntry(existingId) : undefined;
  if (existingId && (!prior || prior.status === "removed")) return failure("This entry is unavailable.", 404);
  if (prior && version !== prior.updatedAt) return failure("This entry changed in another session. Refresh and try again.", 409);

  const uploaded = await saveCover(form.get("coverFile"));
  const cover = uploaded || brandAsset || (clearCover ? "" : (prior?.cover ?? ""));

  const now = nextVersion(prior?.updatedAt);
  const updated = {
    ...fields,
    id: existingId || crypto.randomUUID(),
    cover,
    updatedAt: now,
    publishedAt: fields.status === "published" ? (prior?.publishedAt || now) : (prior?.publishedAt || ""),
  };
  let saved = false;
  try {
    saved = await writeEntry(updated, prior);
  } catch (error) {
    if (uploaded) await deleteCover(uploaded);
    throw error;
  }
  if (!saved) {
    if (uploaded) await deleteCover(uploaded);
    return failure("This entry changed in another session. Refresh and try again.", 409);
  }
  if (prior?.cover && prior.cover !== cover) await deleteCover(prior.cover);
  return Response.json({ entry: updated }, { headers: { "Cache-Control": "no-store" } });
}

async function removeEntry(form: FormData) {
  const id = form.get("id");
  if (typeof id !== "string" || !id || id.length > 100) return failure("Invalid entry.", 400);
  const entry = await findEntry(id);
  if (!entry || entry.status === "removed") return failure("This entry is unavailable.", 404);
  if (form.get("version") !== entry.updatedAt) return failure("This entry changed in another session. Refresh and try again.", 409);

  // Preserve a tombstone for bundled work so that removed projects stay removed.
  const removal = { ...entry, status: "removed", cover: "", updatedAt: nextVersion(entry.updatedAt) } as const;
  const removed = await writeEntry(removal, entry);
  if (!removed) return failure("This entry changed in another session. Refresh and try again.", 409);
  if (entry.cover) await deleteCover(entry.cover);
  return Response.json({ removed: id }, { headers: { "Cache-Control": "no-store" } });
}

async function saveContent(form: FormData) {
  const section = form.get("section");
  const input = form.get("value");
  if ((section !== "studio" && section !== "services") || typeof input !== "string" || input.length > 60000) {
    return failure("Invalid website content.", 400);
  }
  let value: unknown;
  try { value = JSON.parse(input); }
  catch { return failure("Invalid website content.", 400); }
  if (section === "services") return saveServices(form, value);
  return saveStudio(form, value);
}

async function saveSectionWithImages<TData, TItem>({
  section,
  data,
  items,
  previousItems,
  storedRevision,
  fieldPrefix,
  getImage,
  setImage,
  conflictMessage,
  sizeErrorMessage,
  form,
}: {
  section: "studio" | "services";
  data: TData;
  items: TItem[];
  previousItems: TItem[];
  storedRevision?: string;
  fieldPrefix: string;
  getImage: (item: TItem) => string;
  setImage: (item: TItem, image: string) => void;
  conflictMessage: string;
  sizeErrorMessage: string;
  form: FormData;
}) {
  const existingImages = new Set(previousItems.map(getImage).filter(Boolean));
  if (items.some(item => isUploadedCover(getImage(item)) && !existingImages.has(getImage(item)))) {
    return failure("One of the selected images is unavailable. Refresh and try again.", 409);
  }

  const uploads: string[] = [];
  let uploadedBytes = 0;
  for (const index of items.keys()) {
    const input = form.get(`${fieldPrefix}_${index}`);
    if (input instanceof File) uploadedBytes += input.size;
    if (uploadedBytes > 3 * maxCoverBytes) return failure(sizeErrorMessage, 413);
  }
  try {
    for (const [index, item] of items.entries()) {
      const uploaded = await saveCover(form.get(`${fieldPrefix}_${index}`));
      if (uploaded) {
        uploads.push(uploaded);
        setImage(item, uploaded);
      }
    }
  } catch (error) {
    await Promise.all(uploads.map(deleteCover));
    throw error;
  }

  const db = getDb();
  const content = { value: JSON.stringify(data), revision: crypto.randomUUID() };
  let saved = false;
  if (storedRevision !== undefined) {
    const [result] = await db.update(siteContent).set(content)
      .where(and(eq(siteContent.section, section), eq(siteContent.revision, storedRevision)));
    saved = result.affectedRows > 0;
  } else {
    try {
      await db.insert(siteContent).values({ section, ...content });
      saved = true;
    } catch (error) {
      if (!isDuplicateKey(error)) throw error;
    }
  }
  if (!saved) {
    await Promise.all(uploads.map(deleteCover));
    return failure(conflictMessage, 409);
  }
  const currentImages = new Set(items.map(getImage).filter(Boolean));
  await Promise.all([...existingImages].filter(image => !currentImages.has(image)).map(deleteCover));
  return Response.json({ content: data }, { headers: { "Cache-Control": "no-store" } });
}

async function saveStudio(form: FormData, value: unknown) {
  const parsed = studioSchema.safeParse(value);
  if (!parsed.success) return failure(parsed.error.issues[0].message, 400);
  const [stored] = await getDb().select().from(siteContent).where(eq(siteContent.section, "studio")).limit(1);
  const previous = studioSchema.safeParse(parseContentValue(stored?.value));
  return saveSectionWithImages({
    section: "studio",
    data: parsed.data,
    items: parsed.data.team,
    previousItems: (previous.success ? previous.data : defaultContent.studio).team,
    storedRevision: stored?.revision,
    fieldPrefix: "profilePhoto",
    getImage: person => person.photo,
    setImage: (person, photo) => { person.photo = photo; },
    conflictMessage: "Profiles changed in another session. Refresh and try again.",
    sizeErrorMessage: "Upload up to 15 MB of profile images at a time.",
    form,
  });
}

async function saveServices(form: FormData, value: unknown) {
  const parsed = servicesSchema.safeParse(value);
  if (!parsed.success) return failure(parsed.error.issues[0].message, 400);
  const [stored] = await getDb().select().from(siteContent).where(eq(siteContent.section, "services")).limit(1);
  const previous = servicesSchema.safeParse(parseContentValue(stored?.value));
  return saveSectionWithImages({
    section: "services",
    data: parsed.data,
    items: parsed.data,
    previousItems: previous.success ? previous.data : defaultContent.services,
    storedRevision: stored?.revision,
    fieldPrefix: "serviceCover",
    getImage: service => service.cover,
    setImage: (service, cover) => { service.cover = cover; },
    conflictMessage: "Services changed in another session. Refresh and try again.",
    sizeErrorMessage: "Upload up to 15 MB of service images at a time.",
    form,
  });
}

function totalFormBytes(form: FormData) {
  let total = 0;
  for (const value of form.values()) {
    total += value instanceof File ? value.size : Buffer.byteLength(value, "utf8");
  }
  return total;
}

export async function POST(request: Request) {
  try {
    if (!adminRequestOrigin(request)) return failure("Open Studio Admin directly and try again.", 403);
    if (!await getPortfolioAdmin()) return failure("Studio administrator access is required.", 403);
    const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
    if (!contentType.startsWith("multipart/form-data;")) return failure("Unsupported request format.", 415);
    const maxRequestBytes = 3 * maxCoverBytes + 128 * 1024;
    if (Number(request.headers.get("content-length")) > maxRequestBytes) return failure("Upload up to 15 MB of images at a time.", 413);

    const form = await request.formData();
    if (totalFormBytes(form) > maxRequestBytes) return failure("Upload up to 15 MB of images at a time.", 413);
    switch (form.get("action")) {
      case "save": return await saveEntry(form);
      case "remove": return await removeEntry(form);
      case "content": return await saveContent(form);
      default: return failure("Unknown action.", 400);
    }
  } catch (error) {
    if (error instanceof CoverError) return failure(error.message, error.status);
    console.error("Portfolio admin request failed", error);
    return failure("The change could not be saved. Please try again.", 500);
  }
}
