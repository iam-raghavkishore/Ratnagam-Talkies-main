import type { entries } from "../db/schema";

export const projectKinds = ["studio", "personal", "group"] as const;
export const entryKinds = [...projectKinds, "blog"] as const;

export type Entry = typeof entries.$inferSelect;
export type EntryKind = Entry["kind"];

export const kinds: Record<EntryKind, string> = {
  studio: "Studio work",
  personal: "Personal project",
  group: "Group project",
  blog: "Blog post",
};

export const formats = [
  "Live-action film", "AI film", "Hybrid film", "Documentary & docudrama",
  "2D & 3D animation", "Live-action advertising", "AI advertising",
  "Live-action music video", "AI music video", "Microdrama", "Web series",
  "Reels & short-form", "Post-production", "Writing & workshops",
  "Books", "Production portfolio", "Branded content",
] as const;

export function formatPublishedDate(value: string, dateStyle: "medium" | "long" = "medium") {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", { dateStyle, timeZone: "Asia/Kolkata" }).format(date);
}

const common = { kind: "studio", status: "published", year: "", credits: "", updatedAt: "", publishedAt: "" } as const;
export const startingWork: Entry[] = [
  {
    ...common, id: "selected-productions", title: "Selected Productions", category: "Production portfolio",
    summary: "Explore the Ratnagam Talkies production portfolio.",
    body: "Browse the studio’s collection of work in the portfolio folder.",
    cover: "/media/production.webp",
    link: "https://drive.google.com/drive/folders/1c0AgJgZNzBxtfk0mLlA7Zd3onWraXxyq?usp=sharing",
  },
  {
    ...common, id: "docudrama", title: "DocuDrama", category: "Documentary & docudrama",
    summary: "A docudrama collection from Guru App.",
    body: "Explore the DocuDrama collection from Guru App.",
    cover: "/media/docudrama.webp", credits: "Guru App",
    link: "https://drive.google.com/drive/folders/1d0ugwv5eDn9Th0SDcU92rlrN1CTJGCbE?usp=sharing",
  },
  {
    ...common, id: "portfolio-film", title: "Advertisement Film", category: "Live-action advertising",
    summary: "Watch the Vanix E-Charger advertisement film from the studio portfolio.",
    body: "Commercial advertisement film produced for Vanix E-Charger.",
    cover: "/media/work/advertisement-film.webp",
    link: "https://drive.google.com/file/d/1P-CHpZqXn6S2bBci90MhtSezzxni-uX6/view?usp=sharing",
  },
];
