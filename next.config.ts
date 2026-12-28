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
  // `import source from "./file.tsx?raw"` gives a file's text, for test pages that show the code that renders them
  turbopack: {
    rules: {
      "*.tsx": { condition: { query: "?raw" }, type: "text" },
    },
  },
  experimental: {
    // Dev only: React's debug info comes in the page instead of over the hot-reload websocket. A page waits for it before
    // anything on it works, so on a phone whose websocket stalls, no button ever did
    reactDebugChannel: false,
    agentUpgrade: "security",
  },
  async redirects() {
    return [
      // The old everything feed; the homepage is that feed now
      { source: "/new", destination: "/", permanent: true },
      // The notes feed, filtered by type and tag, made a URL per combination that crawlers fetched endlessly. Its tag
      // links now go to /tags; the query string (?tag=…) carries over, and a leftover ?type= is ignored there
      { source: "/notes/feed", destination: "/tags", permanent: true },
      // The tags page lived under /notes until it became the site's tag filter
      { source: "/notes/tags", destination: "/tags", permanent: true },
      // Articles that lived at the top level until they were filed with the notes
      {
        source: "/:page(browser-support|gold-headings|line-endings|python-javascript-node)",
        destination: "/notes/:page",
        permanent: true,
      },
      // Every artifact as a full-screen carousel, until it was dropped for the gems page, which lists them all too
      { source: "/arcade", destination: "/gems", permanent: true },
    ];
  },
};

export default nextConfig;
