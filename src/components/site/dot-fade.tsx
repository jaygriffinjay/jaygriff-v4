"use client";

import { ease } from "@/lib/dots";
import { DotCanvas } from "./dot-canvas";

const down = (_: number, y: number) => ease(y);

/** One background breaking up into the next: a strip of dots in the next one's colour (its text colour), thickening down
 * into solid (/notes/page-endings compares it with other ways to end a page) */
export function DotFade({ className }: { className?: string }) {
  return <DotCanvas density={down} closing className={className} />;
}

/** Whole over the first two fifths, then breaking up slowly to nothing at the right */
const away = (_: number, __: number, x: number) => ease(Math.min(1, 1.6 * (1 - x)));

/** A card breaking up into the page, the way its arrow points: its background, in its text colour */
export function DotDissolve({ className }: { className?: string }) {
  return <DotCanvas density={away} closing className={className} />;
}
