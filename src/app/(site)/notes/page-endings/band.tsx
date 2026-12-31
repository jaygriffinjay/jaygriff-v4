"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import styles from "./band.module.css";

/** Space from one dot to the next, in CSS pixels: the page titles' */
const PITCH = 3;
/** A dot's radius as a share of that, as in the dotted headings, and the least that leaves no gap between four dots */
const RADIUS = 0.52;
const SOLID = 0.72;

/** The order an 8 by 8 patch of dots lights up in as it gets denser (a Bayer matrix), as the shapes' 4 by 4 one is, but
 * finer, for a long slow fade */
const ORDER = Array.from({ length: 64 }, (_, i) => {
  const x = i % 8;
  const y = i >> 3;
  let order = 0;
  for (let bit = 0; bit < 3; bit++) order = order * 4 + ((((x >> bit) & 1) ^ ((y >> bit) & 1)) * 2 + ((y >> bit) & 1));
  return (order + 0.5) / 64;
});

/** The colours of the glow at the bottom of the site's pages (footer.module.css), and how far across each one is */
const RAINBOW: [number, string][] = [
  [0, "#ff2d75"],
  [0.11, "#ff8a00"],
  [0.19, "#ffd23f"],
  [0.31, "#00e0a4"],
  [0.44, "#00b3ff"],
  [0.56, "#5b5cff"],
  [0.68, "#c03cff"],
  [0.79, "#ff2d75"],
  [0.86, "#ff8a00"],
  [1, "#00e0ff"],
];

/** Three ridges, the nearest first: lowest and brightest, each hiding what's behind it. `ledge` is how far down it's
 * level when the logo rests on it */
const RIDGES = [
  { name: "near", top: 0.62, sway: 0.11, long: 180, phase: 4.4, strength: 1, ledge: 0.72 },
  { name: "middle", top: 0.44, sway: 0.15, long: 115, phase: 2.6, strength: 0.65, ledge: 0.5 },
  { name: "far", top: 0.24, sway: 0.15, long: 150, phase: 0.4, strength: 0.4, ledge: 0.16 },
];

/** Which hill has a level ledge in the middle, for the logo to rest on */
export type Rest = "near" | "far";

/** The ledge: level this far either side of the middle, easing back into the hill by LEDGE_END, in pixels. Its ground is
 * solid for LEDGE_DEPTH of the hills' height, room for the logo's base with some in front of it */
const LEDGE = 52;
const LEDGE_END = 210;
const LEDGE_DEPTH = 0.09;

/** 1 on the ledge, 0 past where it ends, and a smooth slope between */
function ledgeAt(fromMiddle: number) {
  const t = Math.min(1, Math.max(0, (LEDGE_END - Math.abs(fromMiddle)) / (LEDGE_END - LEDGE)));
  return t * t * (3 - 2 * t);
}

/** `hills` thin out to nothing at their foot, for something to come under them. `ground` runs off the bottom, for the
 * very end of a page */
export type Kind = "in" | "out" | "hills" | "ground";

/** How dense the dots are at a point, 0 to 1: across in pixels from the middle, `y` from 0 at the top to 1 at the bottom */
function densityAt(kind: Kind, fromMiddle: number, y: number, rest?: Rest) {
  if (kind === "in" || kind === "out") {
    const t = kind === "in" ? y : 1 - y;
    return t * t * (3 - 2 * t);
  }
  // the hills are placed from the middle, so there's a valley there at every width
  const x = fromMiddle + 590;
  for (const { name, top, sway, long, phase, strength, ledge } of RIDGES) {
    const level = name === rest ? ledgeAt(fromMiddle) : 0;
    const hill = top + sway * (Math.sin(x / long + phase) + 0.45 * Math.sin((x / long) * 2.3 + phase * 1.7));
    const crest = hill + (ledge - hill) * level;
    if (y < crest) continue;
    // bright along its crest, thinning below
    if (kind === "ground") return strength * Math.exp(-(y - crest) * 3.5);
    const bright = strength + (1 - strength) * level;
    return bright * Math.exp(-Math.max(0, y - crest - LEDGE_DEPTH * level) * 6) * Math.min(1, (1 - y) * 4);
  }
  return 0;
}

/** A strip of dots across the page, in its text colour or the rainbow: thickening down into solid colour (`in`),
 * thinning out of it (`out`), or drawn as hills */
export function Band({
  kind,
  rest,
  rainbow = false,
  className,
}: {
  kind: Kind;
  rest?: Rest;
  rainbow?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const paint = () => {
      const { width, height } = canvas.getBoundingClientRect();
      const context = canvas.getContext("2d");
      if (!width || !context) return;
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      const step = Math.max(1, Math.round(PITCH * ratio));
      const cols = Math.ceil(canvas.width / step);
      const rows = Math.ceil(canvas.height / step);
      if (rainbow) {
        const across = context.createLinearGradient(0, 0, canvas.width, 0);
        for (const [at, color] of RAINBOW) across.addColorStop(at, color);
        context.fillStyle = across;
        context.globalAlpha = 0.85;
      } else {
        context.fillStyle = getComputedStyle(canvas).color;
      }
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const density = densityAt(kind, (col - cols / 2) * PITCH, (row + 0.5) / rows, rest);
          if (density < ORDER[(row % 8) * 8 + (col % 8)]) continue;
          // dots in a fade swell as they close up, so it ends in flat colour
          const swell = kind === "in" || kind === "out" ? Math.max(0, (density - 0.8) / 0.2) : 0;
          context.beginPath();
          context.arc(
            (col + 0.5) * step,
            (row + 0.5) * step,
            step * (RADIUS + (SOLID - RADIUS) * swell),
            0,
            Math.PI * 2,
          );
          context.fill();
        }
      }
    };
    const observer = new ResizeObserver(paint);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [kind, rest, rainbow]);

  return <canvas ref={ref} aria-hidden className={cn(styles.band, className)} />;
}
