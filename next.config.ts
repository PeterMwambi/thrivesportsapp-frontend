import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,

  async rewrites() {
    return [
      {
        source: "/login",
        destination: "/client/login"
      },
      {
        source: "/forgot-password",
        destination: "/client/forgot-password"
      },
      {
        source: "/reset-password",
        destination: "/client/reset-password"
      }
    ];
  },

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css"
      }
    }
  }
};

export default nextConfig;
