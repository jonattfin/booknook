import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    const apiUrl = process.env.BACKEND_GRAPHQL_URL ?? "http://localhost:5225/graphql";
    return [
      {
        source: "/graphql",
        destination: apiUrl,
      },
    ];
  },
};

export default nextConfig;
