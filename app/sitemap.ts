import type { MetadataRoute } from "next";
import { listPublicEntries } from "../lib/portfolio-data";
import { getPublicSiteOrigin } from "../lib/site-origin";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getPublicSiteOrigin();
  const projects = await listPublicEntries("projects");

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${origin}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${origin}/services`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${origin}/author`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${origin}/blog`, changeFrequency: "weekly", priority: 0.8 },
  ];

  const entryRoutes: MetadataRoute.Sitemap = projects.map(entry => {
    const parsed = entry.publishedAt ? new Date(entry.publishedAt) : null;
    return {
      url: `${origin}/entry/${entry.id}`,
      lastModified: parsed && !Number.isNaN(parsed.getTime()) ? parsed : undefined,
      changeFrequency: "monthly",
      priority: 0.7,
    };
  });

  return [...staticRoutes, ...entryRoutes];
}
