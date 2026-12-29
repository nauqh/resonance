import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
  redirects() {
    return [
      { source: "/home", destination: "/", permanent: true },
      { source: "/diagnose", destination: "/input", permanent: true },
    ];
  },
};

export default nextConfig;
