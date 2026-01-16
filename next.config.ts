import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "remoassetslogos.s3.us-east-1.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "remoassetslogos.s3.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "remoassetdevices.s3.us-east-1.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "remoassetdevices.s3.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "a-us.storyblok.com",
      },
      {
        protocol: "https",
        hostname: "remoassetdevices-prod.s3.amazonaws.com",
      },
    ],
  },
};

export default nextConfig;
