import type { NextConfig } from "next";

/** Sito interamente statico: esce in ./out. NEXT_PUBLIC_BASE_PATH serve solo se il sito vive in una sottocartella. */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  ...(basePath ? { basePath } : {}),
};

export default nextConfig;
