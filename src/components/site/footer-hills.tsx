"use client";

import { DotCanvas } from "./dot-canvas";

/** How tall the whole picture is, in pixels. With less room, it's the same hills, cropped at the foot */
const FULL = 256;

/** Three ridges, the nearest first: lowest and brightest, each hiding what's behind it. `top` is how far down each is, as
 * a share of the whole picture, and `sway` how far it rolls either side of that */
const RIDGES = [
  { top: 0.62, sway: 0.11, long: 180, phase: 4.4, strength: 1 },
  { top: 0.44, sway: 0.15, long: 115, phase: 2.6, strength: 0.65 },
  { top: 0.24, sway: 0.15, long: 150, phase: 0.4, strength: 0.4 },
];

/** The farthest one has a ledge in the middle for the logo to stand on: this far down (footer.module.css has it too, as
 * --ledge), level this many pixels either side, easing back into the hill by LEDGE_END, and solid for LEDGE_DEPTH */
const FARTHEST = RIDGES.length - 1;
const LEDGE = 0.16;
const LEDGE_WIDTH = 52;
const LEDGE_END = 210;
const LEDGE_DEPTH = 0.09;

/** 1 on the ledge, 0 past where it ends, and a smooth slope between */
function ledgeAt(fromMiddle: number) {
  const t = Math.min(1, Math.max(0, (LEDGE_END - Math.abs(fromMiddle)) / (LEDGE_END - LEDGE_WIDTH)));
  return t * t * (3 - 2 * t);
}

function hills(fromMiddle: number, down: number, _: number, height: number) {
  // how far down the whole picture this is, and where it's cropped
  const y = (down * height) / FULL;
  const foot = height / FULL;
  // placed from the middle, so the same hills are there at every width
  const x = fromMiddle + 590;
  for (const [i, { top, sway, long, phase, strength }] of RIDGES.entries()) {
    const level = i === FARTHEST ? ledgeAt(fromMiddle) : 0;
    const hill = top + sway * (Math.sin(x / long + phase) + 0.45 * Math.sin((x / long) * 2.3 + phase * 1.7));
    const crest = hill + (LEDGE - hill) * level;
    if (y < crest) continue;
    // bright along its crest, thinning below, and out to nothing only right at the foot of the picture, so the hills sit
    // on the links under them instead of floating
    const bright = strength + (1 - strength) * level;
    return bright * Math.exp(-Math.max(0, y - crest - LEDGE_DEPTH * level) * 5) * Math.min(1, (foot - y) * 9);
  }
  return 0;
}

/** Hills in dots, for the logo to stand on in the footer (/notes/page-endings has the others tried) */
export function FooterHills({ className }: { className?: string }) {
  return <DotCanvas density={hills} className={className} />;
}
