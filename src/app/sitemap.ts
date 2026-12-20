import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

/** Generated at build time (also required by the static GitHub Pages export). */
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date(site.updated);
  return [
    { url: `${site.url}/`, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${site.url}/cookie`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];
}
