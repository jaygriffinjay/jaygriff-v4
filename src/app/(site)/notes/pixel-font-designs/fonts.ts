import {
  DotGothic16,
  Geist_Pixel,
  Jersey_10,
  Jersey_15,
  Micro_5,
  Pixelify_Sans,
  Press_Start_2P,
  Silkscreen,
  Tiny5,
  VT323,
} from "next/font/google";
import type { PixelFont } from "@/components/site/particle-title";

// Pixel fonts, loaded on this page only, and only when a title asks for one
const geistPixel = Geist_Pixel({ weight: "400", subsets: ["latin"], preload: false, adjustFontFallback: false });
const pixelify = Pixelify_Sans({ weight: "400", subsets: ["latin"], preload: false, adjustFontFallback: false });
const jersey10 = Jersey_10({ weight: "400", subsets: ["latin"], preload: false, adjustFontFallback: false });
const jersey15 = Jersey_15({ weight: "400", subsets: ["latin"], preload: false, adjustFontFallback: false });
const silkscreen = Silkscreen({ weight: "700", subsets: ["latin"], preload: false, adjustFontFallback: false });
const pressStart = Press_Start_2P({ weight: "400", subsets: ["latin"], preload: false, adjustFontFallback: false });
const tiny5 = Tiny5({ weight: "400", subsets: ["latin"], preload: false, adjustFontFallback: false });
const micro5 = Micro_5({ weight: "400", subsets: ["latin"], preload: false, adjustFontFallback: false });
const vt323 = VT323({ weight: "400", subsets: ["latin"], preload: false, adjustFontFallback: false });
const dotGothic = DotGothic16({ weight: "400", subsets: ["latin"], preload: false, adjustFontFallback: false });

/** One font to try: its family and weight for the canvas, and its own pixel grid */
export type Face = { family: string; weight: number; pixel: PixelFont };

/** The fonts, with their grids measured from their outlines: units per em over units per pixel */
export const FACES = {
  geistPixel: { family: geistPixel.style.fontFamily, weight: 400, pixel: { perEm: 1000 / 38, cap: 19 } },
  pixelify: { family: pixelify.style.fontFamily, weight: 400, pixel: { perEm: 1000 / 90.5, cap: 7, foot: 0.012 } },
  jersey10: { family: jersey10.style.fontFamily, weight: 400, pixel: { perEm: 1400 / 75, cap: 10 } },
  jersey15: { family: jersey15.style.fontFamily, weight: 400, pixel: { perEm: 27, cap: 15 } },
  silkscreen: { family: silkscreen.style.fontFamily, weight: 700, pixel: { perEm: 8, cap: 5 } },
  pressStart: { family: pressStart.style.fontFamily, weight: 400, pixel: { perEm: 8, cap: 7 } },
  tiny5: { family: tiny5.style.fontFamily, weight: 400, pixel: { perEm: 8, cap: 5 } },
  micro5: { family: micro5.style.fontFamily, weight: 400, pixel: { perEm: 11, cap: 5 } },
  vt323: { family: vt323.style.fontFamily, weight: 400, pixel: { perEm: 25, cap: 14 } },
  dotGothic: { family: dotGothic.style.fontFamily, weight: 400, pixel: { perEm: 16, cap: 13, foot: 0.028 } },
} satisfies Record<string, Face>;
