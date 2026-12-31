"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import styles from "./note-shape.module.css";

/** Space from one dot to the next, in CSS pixels */
const PITCH = 2;
/** A dot's radius as a share of that: the dotted headings' own (scripts/dot-font.py), so dots side by side join up */
const RADIUS = 0.52;

// The order a 4 by 4 patch of dots lights up in as it gets brighter (a Bayer matrix), which makes the dither's pattern
const ORDER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);

/** How bright each dot's patch of the picture is, 0 to 1, evened out so thin lines come out as bright as a solid shape */
function brightnessOf({ width, height, data }: ImageData, cols: number, rows: number) {
  const cells: number[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const left = Math.floor((col / cols) * width);
      const right = Math.max(left + 1, Math.floor(((col + 1) / cols) * width));
      const top = Math.floor((row / rows) * height);
      const bottom = Math.max(top + 1, Math.floor(((row + 1) / rows) * height));
      let total = 0;
      for (let y = top; y < bottom; y++) for (let x = left; x < right; x++) total += data[(y * width + x) * 4];
      cells.push(total / ((bottom - top) * (right - left)) / 255);
    }
  }
  const lit = cells.filter((light) => light > 0.05).sort((a, b) => a - b);
  const bright = Math.max(0.3, lit[Math.floor(lit.length * 0.95)] ?? 1);
  return cells.map((light) => Math.min(1, light / bright));
}

/** Draws the picture as dots, each there or not, thinning out over its last two fifths into the card, or `alone`, just at
 * its edges all round, as some shapes run out past them */
function draw(canvas: HTMLCanvasElement, picture: ImageData, dot: string, lit: string, alone: boolean) {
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

  brightnessOf(picture, cols, rows).forEach((light, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const order = ORDER[(row % 4) * 4 + (col % 4)];
    const [x, y] = [(col + 0.5) / cols, (row + 0.5) / rows];
    // alone, inside a rounded box, so a shape that fills its picture isn't one with corners
    const out = Math.cbrt(Math.abs(2 * x - 1) ** 3 + Math.abs(2 * y - 1) ** 3);
    const fade = Math.max(0, Math.min(1, alone ? (1 - out) / 0.25 : (1 - y) / 0.4));
    if (Math.min(1, (light - 0.1) / 0.6) * fade < order) return;
    context.fillStyle = ((light - 0.55) / 0.4) * fade > order ? lit : dot;
    context.beginPath();
    context.arc((col + 0.5) * step, (row + 0.5) * step, step * RADIUS, 0, Math.PI * 2);
    context.fill();
  });
}

/** A page's shape (lib/note-shape.ts), drawn in its project's colour in dots like the dotted headings', on a card, or
 * `alone` on the page. Only decoration */
export function NoteShape({
  src,
  dot,
  lit,
  alone = false,
  className,
}: {
  src: string;
  dot: string;
  lit: string;
  alone?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let picture: ImageData | null = null;
    const paint = () => {
      if (picture) draw(canvas, picture, dot, lit, alone);
    };
    const image = new Image();
    image.onload = () => {
      const copy = document.createElement("canvas");
      copy.width = image.naturalWidth;
      copy.height = image.naturalHeight;
      const context = copy.getContext("2d");
      if (!context) return;
      context.drawImage(image, 0, 0);
      picture = context.getImageData(0, 0, copy.width, copy.height);
      paint();
    };
    image.src = src;
    const observer = new ResizeObserver(paint);
    observer.observe(canvas);
    return () => {
      image.onload = null;
      observer.disconnect();
    };
  }, [src, dot, lit, alone]);

  return <canvas ref={ref} aria-hidden className={cn(styles.shape, className)} />;
}
