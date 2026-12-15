import type { NextConfig } from "next";
import { rewrites } from "./lib/i18n/config";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Anderstalige paden (/pl/zrob-zdjecie) naar de Nederlands genoemde mappen onder app/[lang]; zie lib/i18n/config.ts.
  async rewrites() {
    return rewrites();
  },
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
