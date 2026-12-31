import { portfolioEntries, type Entry } from "./portfolio";
import { defaultContent, type CustomContent } from "./studio-content";

export function listAllPublicEntries(): Entry[] {
  return portfolioEntries.filter(entry => entry.status === "published");
}

export async function listPublicEntries(scope: "projects" | "blog"): Promise<Entry[]> {
  const isInScope = (entry: Entry) => (entry.kind === "blog") === (scope === "blog");
  return portfolioEntries.filter(entry => entry.status === "published" && isInScope(entry));
}

export async function findEntry(id: string): Promise<Entry | undefined> {
  return portfolioEntries.find(entry => entry.id === id);
}

export async function getCustomContent(): Promise<CustomContent> {
  return defaultContent;
}
