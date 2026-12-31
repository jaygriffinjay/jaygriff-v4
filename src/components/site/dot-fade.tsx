"use client";

import { DotCanvas } from "./dot-canvas";

const thickening = (_: number, y: number) => y * y * (3 - 2 * y);

/** One background breaking up into the next: a strip of dots in the next one's colour (its text colour), thickening down
 * into solid (/notes/page-endings compares it with other ways to end a page) */
export function DotFade({ className }: { className?: string }) {
  return <DotCanvas density={thickening} closing className={className} />;
}
