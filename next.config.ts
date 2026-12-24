import type { NextConfig } from "next";

const LISTING_PHOTO_HOSTS = [
  "metro-tonight.s3.us-west-1.amazonaws.com",
  "assets.guesty.com",
  "guesty-listing-images.s3.amazonaws.com",
  "pms.metrohospitality.com",
  "d2mx7jgm858kj8.cloudfront.net",
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  reactCompiler: true,
  typedRoutes: true,
  images: {
    remotePatterns: LISTING_PHOTO_HOSTS.map((hostname) => ({
      protocol: "https" as const,
      hostname,
    })),
  },
};

export default nextConfig;
