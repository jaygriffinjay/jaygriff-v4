"use client";

import { ease } from "@/lib/dots";
import { DotCanvas } from "./dot-canvas";

/** How dense the dots are at the very bottom, 0 to 1: thin enough all the way for the links to be read over them */
const MOST = 0.3;

/** Low swells of different widths, thickest along the bottom edge and thinning out to nothing at their tops */
function drift(fromMiddle: number, y: number) {
  // placed from the middle, so the same swells are there at every width
  const x = fromMiddle + 590;
  const top = 0.4 + 0.17 * Math.sin(x / 150 + 0.4) + 0.12 * Math.sin(x / 67 + 2.1);
  return MOST * ease(Math.max(0, (y - top) / (1 - top)));
}

/** Dots drifting up from the bottom of the page, behind the footer (/notes/page-endings has the hills that were there) */
export function FooterDots({ className }: { className?: string }) {
  return <DotCanvas density={drift} className={className} />;
}
