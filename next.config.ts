import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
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
  },
  images: {
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      {
        protocol: "http",
        hostname: "10.151.255.87",
        port: "8000",
        pathname: "/storage/**"
      },
      {
        protocol: "https",
        hostname: "api.thrivesportske.com",
        pathname: "/storage/**"
      }
    ]
  }
};

export default nextConfig;
