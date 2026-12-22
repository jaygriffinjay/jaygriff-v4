import { Geist, Geist_Mono } from "next/font/google";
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

// display face for my name on the resume, and once the site name's, carried over from jaygriff v2; self-hosted because
// next/font/google has no fallback metrics for it and warns on every build. Only loaded where it's used
export const sekuya = localFont({
  variable: "--font-sekuya",
  src: "./fonts/Sekuya-Regular.ttf",
  weight: "400",
  display: "swap",
  preload: false,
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

// blocky pixel letters drawn in dots, for the main sections' titles and my name (styles/dot-title.css). Made from Jersey
// 10 by scripts/dot-font.py, under its license (fonts/Jersey10-OFL.txt). Preloaded, and a title waits for it rather than
// showing in another font first
export const jersey10FineDots = localFont({
  variable: "--font-jersey-10-fine-dots",
  src: "./fonts/Jersey10FineDots-Regular.woff2",
  weight: "400",
  display: "block",
  adjustFontFallback: false,
});

// the same letters in fewer dots, one to a pixel, for the site name in the navbar and smaller headings
// (styles/dot-heading.css)
export const jersey10Dots = localFont({
  variable: "--font-jersey-10-dots",
  src: "./fonts/Jersey10Dots-Regular.woff2",
  weight: "400",
  display: "block",
  adjustFontFallback: false,
});

export const fontVariables = [geistSans, geistMono, jetbrainsMono, sekuya, inter, seti, jersey10FineDots, jersey10Dots]
  .map((f) => f.variable)
  .join(" ");
