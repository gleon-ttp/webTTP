import type { MetadataRoute } from "next";
import { sito } from "@/contenuti";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/privacy/", "/cookie/"].map((p) => ({ url: `${sito.indirizzo}${p}`, lastModified: sito.aggiornato }));
}
