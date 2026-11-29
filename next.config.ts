import type { NextConfig } from "next";

// GitHub Pages build (npm run build:pages): static export under /proyecto, no API routes.
const pages = process.env.GITHUB_PAGES === "true";
const basePath = pages ? "/proyecto" : "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_STATIC_EXPORT: pages ? "1" : "",
    // Supabase Edge Functions (supabase/functions): voice session + AI assistant on the static build.
    NEXT_PUBLIC_FUNCTIONS_URL: process.env.NEXT_PUBLIC_FUNCTIONS_URL ?? (pages ? "https://tbfevbzdjitnlyscaalo.supabase.co/functions/v1" : ""),
  },
  ...(pages
    ? {
        distDir: ".next-pages", // keeps a running dev server (.next) untouched
        output: "export" as const,
        basePath,
        assetPrefix: basePath,
        images: { unoptimized: true },
        trailingSlash: true,
      }
    : {}),
};

export default nextConfig;
