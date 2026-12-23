import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@iona/ui", "@iona/api-client", "@iona/auth", "@iona/utils"],
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
};

export default nextConfig;
