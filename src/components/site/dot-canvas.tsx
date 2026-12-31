"use client";

import { useEffect, useRef } from "react";
import { isLit, PITCH, radiusAt } from "@/lib/dots";
import { cn } from "@/lib/utils";
import styles from "./dot-canvas.module.css";

/** How dense the dots are at a point, 0 to 1: `fromMiddle` in pixels across, `y` from 0 at the top to 1 at the bottom,
 * `x` from 0 at the left to 1 at the right, and the picture's `height` in pixels, for one that's cropped rather than squeezed */
export type Density = (fromMiddle: number, y: number, x: number, height: number) => number;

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
          const here = density((col - cols / 2) * PITCH, (row + 0.5) / rows, (col + 0.5) / cols, height);
          if (!isLit(here, col, row)) continue;
          context.beginPath();
          context.arc((col + 0.5) * step, (row + 0.5) * step, radiusAt(here, step, closing), 0, Math.PI * 2);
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
