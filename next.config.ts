import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // Lets a phone on the home network or the tailnet load the dev server by the laptop's address
  allowedDevOrigins: ["192.168.*.*", "100.*.*.*", "*.ts.net"],
  // Next 16 only serves the qualities listed here; 100 is for the portrait
  images: {
    loader: "custom",
    loaderFile: "./src/lib/cloudflare-image-loader.ts",
    deviceSizes: [640, 800, 1080, 1920],
    imageSizes: [32, 48, 64, 96, 128, 200, 320, 400, 480],
    qualities: [75, 100],
    // Project and page images live in the assets bucket
    remotePatterns: [{ protocol: "https", hostname: "assets.jaygriff.com" }],
  },
  experimental: {
    agentUpgrade: "security",
    // Every production build starts from scratch. Turbopack's build cache (on by default, kept in .next/cache, which
    // Vercel restores between deploys) once served a stale CSS module: production got the new artifact.tsx with the old
    // artifact.module.css, while a clean build of the same commit was right. Slower builds, but what's committed is what ships
    turbopackFileSystemCacheForBuild: false,
  },
};

export default nextConfig;
