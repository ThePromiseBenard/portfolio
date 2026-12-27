import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  typedRoutes: true,
  devIndicators: false,
  turbopack: {
    resolveAlias: {
      "@sanity/eventsource": { browser: "./src/sanity/studio-event-source.ts" },
    },
  },
};

export default nextConfig;
