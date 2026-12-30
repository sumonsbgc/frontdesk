import type { NextConfig } from "next";

const LISTING_PHOTO_HOSTS = [
  "metro-tonight.s3.us-west-1.amazonaws.com",
  "assets.guesty.com",
  "guesty-listing-images.s3.amazonaws.com",
  "pms.metrohospitality.com",
  "d2mx7jgm858kj8.cloudfront.net",
];

function pmsImagePattern() {
  const base = process.env.METRO_API_BASE_URL;
  if (!base) return [];
  const url = new URL(base);
  return [
    {
      protocol: url.protocol.replace(":", "") as "http" | "https",
      hostname: url.hostname,
      port: url.port,
      pathname: "/add-on-images/**",
    },
  ];
}

function localImagePatterns() {
  if (process.env.NODE_ENV === "production") return [];
  return ["localhost", "127.0.0.1", "**.test", "**.localhost"].map((hostname) => ({
    protocol: "http" as const,
    hostname,
    pathname: "/add-on-images/**",
  }));
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  experimental: {
    serverActions: { bodySizeLimit: "11mb" },
    proxyClientMaxBodySize: "11mb",
  },
  images: {
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production",
    remotePatterns: [
      ...LISTING_PHOTO_HOSTS.map((hostname) => ({ protocol: "https" as const, hostname })),
      ...pmsImagePattern(),
      ...localImagePatterns(),
    ],
  },
};

export default nextConfig;
