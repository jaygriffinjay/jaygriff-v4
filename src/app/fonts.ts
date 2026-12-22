import { Geist, Geist_Mono, Jersey_10 } from "next/font/google";
import localFont from "next/font/local";

export const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

export const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const jetbrainsMono = localFont({
  variable: "--font-jetbrains-mono",
  // self-hosted from JetBrains' release: Google's subsets drop the box-drawing, block and arrow glyphs
  src: [
    { path: "./fonts/JetBrainsMono-Variable.woff2", weight: "100 800", style: "normal" },
    { path: "./fonts/JetBrainsMono-Italic-Variable.woff2", weight: "100 800", style: "italic" },
  ],
});

export const inter = localFont({
  variable: "--font-inter",
  src: [
    { path: "./fonts/Inter-VariableFont_opsz,wght.ttf", weight: "100 900", style: "normal" },
    { path: "./fonts/Inter-Italic-VariableFont_opsz,wght.ttf", weight: "100 900", style: "italic" },
  ],
  display: "swap",
  preload: false,
});

// display face for the site name, carried over from jaygriff v2; self-hosted because
// next/font/google has no fallback metrics for it and warns on every build
export const sekuya = localFont({
  variable: "--font-sekuya",
  src: "./fonts/Sekuya-Regular.ttf",
  weight: "400",
  display: "swap",
});

// file icons for code blocks, VS Code's own Seti theme (license in fonts/Seti-LICENSE.txt); glyphs, not text, so no
// fallback metrics, and only loaded once a code block shows one
export const seti = localFont({
  variable: "--font-seti",
  src: "./fonts/seti.woff",
  weight: "400",
  display: "block",
  preload: false,
  adjustFontFallback: false,
});

// blocky pixel letters for the main sections' titles and my name in dots (lib/name-dots.ts); the dots are drawn from
// it, so it's never text on the page. Preloaded, as a title isn't drawn until its font is there
export const jersey10 = Jersey_10({
  variable: "--font-jersey-10",
  subsets: ["latin"],
  weight: "400",
  adjustFontFallback: false,
});

export const fontVariables = [geistSans, geistMono, jetbrainsMono, sekuya, inter, seti, jersey10]
  .map((f) => f.variable)
  .join(" ");
