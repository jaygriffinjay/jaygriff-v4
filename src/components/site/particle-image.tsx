"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import styles from "./particle-image.module.css";

/** A picture's brightness on a square grid: `size` across and down, each cell 0 (dark) to 255 (light), row by row,
 * packed as base64 so it's small to send to the page. Made once from the picture and kept in a data file
 * (PORTRAIT_DOTS in portrait-dots.ts) */
export type ImageDots = { size: number; data: string };

/** Room round the picture, in px, so dots pushed past its edge are still drawn */
const PAD = 24;

/** How a picture becomes dots */
export type DotStyle = {
  /** The grid's spacing in px */
  gap?: number;
  /** Every other row shifted half a step: a honeycomb */
  stagger?: boolean;
  /** How the picture's light shows: by each dot's size (a halftone), by its opacity, or only where it's light enough */
  mode?: "size" | "alpha" | "threshold";
  /** The largest dot's radius as a share of the spacing */
  dot?: number;
  /** Cropped to a circle, as a profile picture */
  round?: boolean;
  /** Dark and light swapped, so the picture's darks are the dots: for a light background behind a darker subject */
  invert?: boolean;
};

/**
 * A picture drawn as dots in the link blue, on a canvas `width` px across: a halftone of it, each dot showing how
 * light that spot is. The pointer pushes the dots out of a circle round it and they settle back: the one place on the
 * site the dots move, to be found. Its brightness comes from a data file made from the picture beforehand, since the
 * picture's host doesn't let a page read its pixels. Decoration: `label` names it for screen readers.
 */
export function ParticleImage({
  dots: source,
  width,
  style,
  label,
  className,
}: {
  dots: ImageDots;
  width: number;
  style?: DotStyle;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const styleKey = JSON.stringify(style ?? {});

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const settings: DotStyle = JSON.parse(styleKey);
    const gap = settings.gap ?? 4;
    const maxR = gap * (settings.dot ?? 0.5);
    const mode = settings.mode ?? "size";

    // The brightness grid, unpacked
    const raw = atob(source.data);
    const cells = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) cells[i] = raw.charCodeAt(i);
    const n = source.size;
    /** How light the picture is at u, v (each 0 to 1 across it), 0 to 1, blended between the four nearest cells */
    const light = (u: number, v: number) => {
      const x = Math.min(n - 1.001, Math.max(0, u * n - 0.5));
      const y = Math.min(n - 1.001, Math.max(0, v * n - 0.5));
      const x0 = Math.floor(x);
      const y0 = Math.floor(y);
      const fx = x - x0;
      const fy = y - y0;
      const at = (cx: number, cy: number) => cells[cy * n + cx] / 255;
      return (
        at(x0, y0) * (1 - fx) * (1 - fy) +
        at(x0 + 1, y0) * fx * (1 - fy) +
        at(x0, y0 + 1) * (1 - fx) * fy +
        at(x0 + 1, y0 + 1) * fx * fy
      );
    };

    const color = getComputedStyle(canvas).color;
    const size = width + PAD * 2;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = size * ratio;
    canvas.height = size * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    type Dot = { x: number; y: number; hx: number; hy: number; vx: number; vy: number; r: number; a: number };
    const dots: Dot[] = [];
    let row = 0;
    for (let y = gap / 2; y < width; y += gap, row++) {
      const shift = settings.stagger && row % 2 ? gap / 2 : 0;
      for (let x = gap / 2 + shift; x < width; x += gap) {
        const u = x / width;
        const v = y / width;
        if (settings.round && Math.hypot(u - 0.5, v - 0.5) > 0.5) continue;
        const b = settings.invert ? 1 - light(u, v) : light(u, v);
        let r = maxR;
        let a = 1;
        if (mode === "size") r = maxR * Math.pow(b, 0.8);
        else if (mode === "alpha") {
          r = maxR * 0.75;
          a = b;
        } else if (b < 0.4) continue;
        else r = maxR * Math.min(1, (b - 0.3) * 2);
        if (r < 0.3 || a < 0.06) continue;
        dots.push({ x: x + PAD, y: y + PAD, hx: x + PAD, hy: y + PAD, vx: 0, vy: 0, r, a });
      }
    }

    const pointer = { x: 0, y: 0, on: false };
    let frame = 0;
    const draw = () => {
      context.clearRect(0, 0, size, size);
      context.fillStyle = color;
      let moving = false;
      for (const d of dots) {
        const dx = d.x - pointer.x;
        const dy = d.y - pointer.y;
        const dist = Math.hypot(dx, dy) || 1;
        const near = pointer.on && dist < 60 ? 1 - dist / 60 : 0;
        d.vx = (d.vx + (dx / dist) * near * 3.5 + (d.hx - d.x) * 0.12) * 0.5;
        d.vy = (d.vy + (dy / dist) * near * 3.5 + (d.hy - d.y) * 0.12) * 0.5;
        d.x += d.vx;
        d.y += d.vy;
        if (Math.abs(d.x - d.hx) + Math.abs(d.y - d.hy) > 0.3 || Math.abs(d.vx) + Math.abs(d.vy) > 0.02) moving = true;
        context.globalAlpha = d.a;
        context.beginPath();
        context.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        context.fill();
      }
      return moving || pointer.on;
    };
    const loop = () => {
      frame = draw() ? requestAnimationFrame(loop) : 0;
    };
    const start = () => {
      if (!frame) frame = requestAnimationFrame(loop);
    };
    draw();

    const move = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      pointer.on = true;
      start();
    };
    const leave = () => {
      pointer.on = false;
    };
    const lift = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") leave();
    };
    canvas.addEventListener("pointerdown", move);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", lift);
    canvas.addEventListener("pointercancel", leave);
    canvas.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener("pointerdown", move);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", lift);
      canvas.removeEventListener("pointercancel", leave);
      canvas.removeEventListener("pointerleave", leave);
    };
  }, [source, width, styleKey]);

  // Its size is known before the script runs, so the page keeps its room from the start
  const box = { "--size": `${width + PAD * 2}px`, "--pad": `${PAD}px` } as React.CSSProperties;
  return <canvas ref={ref} className={cn(styles.canvas, className)} style={box} role="img" aria-label={label} />;
}
