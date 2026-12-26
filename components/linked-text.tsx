import { LinkPreview } from "./link-preview";
import type { ProfileLink } from "../lib/studio-content";

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function LinkedText({ text, links }: { text: string; links: ProfileLink[] }) {
  const validLinks = links.filter(link => link.text.trim() && link.url.trim());
  if (!text || !validLinks.length) return text;

  const sorted = [...validLinks].sort((a, b) => b.text.length - a.text.length);
  const byLower = new Map<string, ProfileLink>();
  for (const link of sorted) {
    const key = link.text.toLowerCase();
    if (!byLower.has(key)) byLower.set(key, link);
  }
  const pattern = new RegExp(`(${[...byLower.keys()].map(escapeRegex).join("|")})`, "gi");
  const parts = text.split(pattern);

  return <>
    {parts.map((part, index) => {
      const matched = byLower.get(part.toLowerCase());
      return matched ? <LinkPreview key={index} link={matched}>{part}</LinkPreview> : part;
    })}
  </>;
}

export function unmatchedLinks(texts: string[], links: ProfileLink[]) {
  const combined = texts.join("\n").toLowerCase();
  return links.filter(link => link.text.trim() && link.url.trim() && !combined.includes(link.text.trim().toLowerCase()));
}
