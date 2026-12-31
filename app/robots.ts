import type { MetadataRoute } from "next";
import { getPublicSiteOrigin } from "../lib/site-origin";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${getPublicSiteOrigin()}/sitemap.xml`,
  };
}
