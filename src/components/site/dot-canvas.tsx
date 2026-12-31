"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import styles from "./dot-canvas.module.css";

/** Space from one dot to the next, in CSS pixels: the page titles' (styles/dot-heading.css) */
const PITCH = 3;
/** A dot's radius as a share of that, as in the dotted headings (scripts/dot-font.py): just over half, so dots side by
 * side join up */
const RADIUS = 0.52;
/** The least radius that leaves no gap between four dots */
const SOLID = 0.72;

/** The order an 8 by 8 patch of dots lights up in as it gets denser (a Bayer matrix), which makes the dither's pattern */
const ORDER = Array.from({ length: 64 }, (_, i) => {
  const x = i % 8;
  const y = i >> 3;
  let order = 0;
  for (let bit = 0; bit < 3; bit++) order = order * 4 + ((((x >> bit) & 1) ^ ((y >> bit) & 1)) * 2 + ((y >> bit) & 1));
  return (order + 0.5) / 64;
});

/** How dense the dots are at a point, 0 to 1: `fromMiddle` in pixels across, `y` from 0 at the top to 1 at the bottom */
export type Density = (fromMiddle: number, y: number) => number;

/** A picture in dots, each there or not, in the text colour, as wide as what holds it. `density` must stay the same
 * function from render to render. With `closing`, dots swell as they close up, so full density is flat colour. Only
 * decoration */
export function DotCanvas({
  density,
  closing = false,
  className,
}: {
  density: Density;
  closing?: boolean;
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
      // whole screen pixels, so every dot is the same
      const step = Math.max(1, Math.round(PITCH * ratio));
      const cols = Math.ceil(canvas.width / step);
      const rows = Math.ceil(canvas.height / step);
      context.fillStyle = getComputedStyle(canvas).color;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const here = density((col - cols / 2) * PITCH, (row + 0.5) / rows);
          if (here < ORDER[(row % 8) * 8 + (col % 8)]) continue;
          const swell = closing ? Math.max(0, (here - 0.8) / 0.2) : 0;
          const radius = step * (RADIUS + (SOLID - RADIUS) * swell);
          context.beginPath();
          context.arc((col + 0.5) * step, (row + 0.5) * step, radius, 0, Math.PI * 2);
          context.fill();
        }
      }
    };
    const observer = new ResizeObserver(paint);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [density, closing]);

  return <canvas ref={ref} aria-hidden className={cn(styles.canvas, className)} />;
}
