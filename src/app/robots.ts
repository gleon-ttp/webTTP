import type { MetadataRoute } from "next";
import { ANTEPRIMA, sito } from "@/contenuti";

export const dynamic = "force-static";

/* In anteprima la scansione resta permessa: Google deve poter leggere il "noindex" della pagina. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, ...(ANTEPRIMA ? {} : { sitemap: `${sito.indirizzo}/sitemap.xml` }) };
}
