import type { NextConfig } from "next";

/**
 * STATIC_EXPORT=1 builds a fully static site (used for GitHub Pages, see scripts/build-pages.mjs).
 * NEXT_PUBLIC_BASE_PATH sets the sub-path the site is served from, e.g. "/webTTP".
 */
const isStatic = process.env.STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  ...(isStatic ? { output: "export" as const, trailingSlash: true, images: { unoptimized: true } } : {}),
  ...(basePath ? { basePath } : {}),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
