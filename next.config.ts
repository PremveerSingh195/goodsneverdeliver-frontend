import type { NextConfig } from "next";
import type { RemotePattern } from "next/dist/shared/lib/image-config";

const remotePatterns: RemotePattern[] = [
  {
    protocol: "https",
    hostname: "*.s3.*.amazonaws.com",
  },
  {
    protocol: "https",
    hostname: "*.s3.amazonaws.com",
  },
  {
    protocol: "https",
    hostname: "s3.*.amazonaws.com",
  },
  {
    protocol: "https",
    hostname: "**.cloudfront.net",
  },
  {
    protocol: "https",
    hostname: "res.cloudinary.com",
  },
  {
    protocol: "https",
    hostname: "lh3.googleusercontent.com",
  },
];

const customMediaBase =
  process.env.AWS_S3_PUBLIC_BASE_URL ?? process.env.NEXT_PUBLIC_S3_PUBLIC_BASE_URL;
if (customMediaBase) {
  try {
    const parsed = new URL(customMediaBase);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      remotePatterns.push({
        protocol: parsed.protocol.replace(":", "") as "http" | "https",
        hostname: parsed.hostname,
        ...(parsed.port ? { port: parsed.port } : {}),
      });
    }
  } catch {
    // Ignore invalid optional URL during config evaluation
  }
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns,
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
