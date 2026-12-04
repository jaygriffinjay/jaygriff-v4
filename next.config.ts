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
    // Small steps under 320 so a small thumbnail is fetched close to the size it shows: shrunk much in the browser, fine
    // lines (ASCII art, logos) alias
    imageSizes: [32, 48, 64, 96, 112, 128, 160, 200, 224, 256, 320, 400, 480],
    qualities: [75, 100],
    // Project and page images live in the assets bucket
    remotePatterns: [{ protocol: "https", hostname: "assets.jaygriff.com" }],
  },
  // Static files stay per deploy (requested with ?dpl=<deploy id>) instead of in Vercel's shared /_next/static/immutable/,
  // which is shared across deploys and skips files whose names already exist. Twice a deploy changed a stylesheet's
  // contents but not its name, so the live HTML (new) loaded the previous deploy's CSS (old): the artifact dock rendered
  // unstyled. Browsers re-download static files after each deploy, which is fine here
  supportsImmutableAssets: false,
  experimental: {
    agentUpgrade: "security",
  },
  // The old everything feed; the homepage is that feed now
  async redirects() {
    return [{ source: "/new", destination: "/", permanent: true }];
  },
};

export default nextConfig;
