"use client";

import { useEffect, useRef } from "react";
import styles from "./particle-title.module.css";

/** Room round the letters, in px, so dots pushed past their edges are still drawn */
const PAD = 32;

/** How the letters become dots; each left out is the plain grid's. Compared on /notes/page-header-designs */
export type DotGrid = {
  /** The grid's spacing in px; left out, 4px from 100px letters up, 3px from 64px, 2px below */
  gap?: number;
  /** The dots' radius as a share of the spacing */
  dot?: number;
  /** How a cell is judged: by how much of it the letters cover, or by the one pixel at its corner */
  sample?: "cover" | "point";
  /** How much of a cell the letters must cover for it to get a dot, 0 to 1 */
  threshold?: number;
  /** Every other row shifted half a step, so the dots sit in a honeycomb rather than a square grid */
  stagger?: boolean;
  /** Each dot sized by how much of its cell the letters cover, so the edges get smaller dots */
  sizeByCover?: boolean;
  /** Each dot nudged off its grid point at random by up to this share of the spacing */
  jitter?: number;
  /** The dots' opacity at rest, 0 to 1 */
  alpha?: number;
  /** How far the link blue is mixed towards white, 0 to 1, for lighter dots */
  tint?: number;
  /** A soft glow round the dots, as a blur in px, laid over them lighter */
  glow?: number;
  /** For a pixel font: its blocks, so each one is drawn as a whole number of dots */
  pixel?: PixelFont;
};

/** A pixel font's own grid, measured from its outlines, and how to lay dots on it */
export type PixelFont = {
  /** How many of the font's pixels make its em */
  perEm: number;
  /** How many of them tall its capitals are */
  cap: number;
  /** How far below the baseline the letters' foot sits, as a share of the em */
  foot?: number;
  /** Dots across one of its pixels; left out, as many as bring its capitals nearest the title's usual height */
  dots?: number;
  /** How many of its pixels to keep below the baseline even when no letter reaches there, so titles are all as tall */
  below?: number;
};

/** How tall Geist's capitals are, as a share of its size: the height a pixel font's are matched to */
const CAP_HEIGHT = 0.71;

/** The letters of a pixel font, each moved so its left edge lands on the dots' grid (some fonts space their letters by
 * part of a pixel), and the width they come to. `context` has the font set, at a size that fits the grid */
function placeLetters(context: CanvasRenderingContext2D, text: string, gap: number) {
  const letters: { char: string; x: number }[] = [];
  let pen = 0;
  let right = 0;
  for (const char of text) {
    const box = context.measureText(char);
    if (char.trim()) {
      const x = Math.round((pen - box.actualBoundingBoxLeft) / gap) * gap + box.actualBoundingBoxLeft;
      letters.push({ char, x });
      right = x + box.actualBoundingBoxRight;
    }
    pen += box.width;
  }
  // The first letter starts at the edge, without the font's own space before it
  const left = letters.length ? letters[0].x - context.measureText(letters[0].char).actualBoundingBoxLeft : 0;
  return { letters: letters.map((letter) => ({ ...letter, x: letter.x - left })), width: right - left };
}

/** The dots for smooth letters (/notes/page-header-designs, "Brighter soft edges"): soft edges, cells the letters only
 * partly cover getting smaller dots, at full strength. The site's own titles are in blocky letters (lib/name-dots.ts);
 * the test pages still compare these */
export const SITE_DOTS: DotGrid = { threshold: 0.12, sizeByCover: true, alpha: 1 };

/** The box a title's room is measured from: its parent, or, in a row that hugs it (`data-title-row`, a title with a
 * chevron beside it), what that row is in, as the row is only as wide as the title makes it */
function roomOf(canvas: HTMLCanvasElement) {
  return canvas.closest("[data-title-row]")?.parentElement ?? canvas.parentElement;
}

/** How wide a title can be: its room, less what's beside it in its row */
function roomFor(canvas: HTMLCanvasElement) {
  const room = roomOf(canvas)?.clientWidth;
  const row = canvas.closest<HTMLElement>("[data-title-row]");
  if (room === undefined || !row) return room;
  const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
  const beside = [...row.children].filter((child) => !child.contains(canvas));
  return beside.reduce((left, child) => left - gap - child.getBoundingClientRect().width, room);
}

/** A number from 0 to 1 that's the same for the same two inputs, for a dot's fixed nudge */
function hash(a: number, b: number) {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * A page title drawn as dots: the letters are drawn once off screen in the title's own font, and a dot sits in each
 * cell of a grid that they mostly cover (`grid` changes how, for comparing). The dots stay put: moving them is kept for
 * my portrait (ParticleImage), to be found. With `push`, for the test pages that compare it, the pointer pushes them
 * straight out of a circle round it, and they settle back home when it moves on, with no bounce
 * (/notes/page-header-designs). Decoration only: the heading it sits in holds the title as text for screen readers.
 */
export function ParticleTitle({ text, grid, push = false }: { text: string; grid?: DotGrid; push?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  // The grid's settings as one string, so the effect reruns only when one of them changes
  const gridKey = JSON.stringify(grid ?? {});

  useEffect(() => {
    const settings: DotGrid = JSON.parse(gridKey);
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    // The dots' colour: the canvas's (the link blue), mixed towards white by `tint`, worked out by the browser
    let color = getComputedStyle(canvas).color;
    if (settings.tint) {
      const probe = document.createElement("span");
      probe.style.color = `color-mix(in oklch, ${color}, white ${Math.round(settings.tint * 100)}%)`;
      canvas.parentElement?.appendChild(probe);
      color = getComputedStyle(probe).color;
      probe.remove();
    }
    const rest = settings.alpha ?? 0.9;
    // A second canvas the dots are copied to, to blur back over them as their glow
    const glowCopy = settings.glow ? document.createElement("canvas") : null;
    let width = 0;
    let height = 0;
    type Dot = { x: number; y: number; vx: number; vy: number; hx: number; hy: number; r: number };
    let dots: Dot[] = [];
    // The grid's spacing and the dots' size, in px
    let gap = 4;
    let radius = 1.35;
    const pointer = { x: 0, y: 0, on: false };
    let frame = 0;

    /** Draws and samples the letters; false when they can't be measured (the canvas off the page, as during a reload) */
    const build = () => {
      if (!canvas.isConnected) return false;
      const style = getComputedStyle(canvas);
      const size = parseFloat(style.fontSize);
      const ratio = window.devicePixelRatio || 1;
      const fontAt = (px: number) => `${style.fontWeight} ${px}px ${style.fontFamily}`;
      let font = fontAt(size);

      // A whole-pixel grid, so the dots land on the screen's pixels (a grid scaled smoothly with the letters fell between
      // pixels and shimmered), stepped down for smaller titles so a stroke is still four or five dots wide: 4px from
      // 100px up, 3px from 64px, 2px below
      gap = settings.gap ?? (size >= 100 ? 4 : size >= 64 ? 3 : 2);

      // As wide as the letters as drawn, which can reach past the text's own width, and as tall as the line, with the
      // room round them for pushed dots; never wider than the column
      context.font = font;
      const box = context.measureText(text);
      const ink = Math.max(box.width, box.actualBoundingBoxRight || 0);
      const column = roomFor(canvas) ?? ink;
      let w = Math.min(column, Math.ceil(ink + size * 0.06)) + PAD * 2;
      let h = Math.ceil(size * 1.05) + PAD * 2;

      // A pixel font: sized so each of its pixels is a whole number of dots. Where that's too wide for the column, the
      // biggest size that fits, from fewer dots a pixel or closer ones. Its letters and their foot sit on the grid
      let placed: { letters: { char: string; x: number }[]; left: number; baseline: number } | null = null;
      if (settings.pixel) {
        const { perEm, cap, foot = 0, below = 0 } = settings.pixel;
        const most = settings.pixel.dots ?? Math.max(1, Math.round((size * CAP_HEIGHT) / (cap * gap)));
        // Every size it could be, biggest first, the wider spacing first where two are the same
        const sizes: { across: number; gap: number }[] = [];
        for (let g = gap; g >= Math.min(gap, 2); g--) for (let a = most; a >= 1; a--) sizes.push({ across: a, gap: g });
        sizes.sort((a, b) => b.across * b.gap - a.across * a.gap || b.gap - a.gap);
        let across = 1;
        let line = { letters: [] as { char: string; x: number }[], width: 0 };
        for (const option of sizes) {
          ({ across, gap } = option);
          font = fontAt(perEm * across * gap);
          context.font = font;
          line = placeLetters(context, text, gap);
          if (line.width <= column) break;
        }
        const pad = Math.ceil(PAD / gap) * gap;
        const tall = context.measureText(text);
        const top = Math.ceil(tall.actualBoundingBoxAscent / gap) * gap;
        const under = Math.max(below * across, Math.ceil(tall.actualBoundingBoxDescent / gap)) * gap;
        placed = { letters: line.letters, left: pad, baseline: pad + top - foot * perEm * across * gap };
        w = Math.min(column, Math.ceil(line.width)) + pad * 2;
        h = top + under + pad * 2;
      }
      if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return false;
      width = w;
      height = h;
      canvas.style.setProperty("--w", `${width}px`);
      canvas.style.setProperty("--h", `${height}px`);
      canvas.style.setProperty("--pad", `${PAD}px`);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      radius = gap * (settings.dot ?? 0.34);

      // A canvas centred in its column can start half a pixel in, which blurs every dot: shift the drawing back onto
      // the pixel grid
      const box0 = canvas.getBoundingClientRect();
      const shiftX = Math.round(box0.left * ratio) / ratio - box0.left;
      const shiftY = Math.round(box0.top * ratio) / ratio - box0.top;
      context.setTransform(ratio, 0, 0, ratio, shiftX * ratio, shiftY * ratio);

      // The letters, off screen, at 1:1. A dot goes in each cell of the grid that the letters cover at least half of,
      // judged from the whole cell rather than one pixel, so the edges follow the letters' shapes
      const letters = document.createElement("canvas");
      letters.width = width;
      letters.height = height;
      const off = letters.getContext("2d", { willReadFrequently: true })!;
      off.font = font;
      off.fillStyle = "#000";
      if (placed) for (const { char, x } of placed.letters) off.fillText(char, placed.left + x, placed.baseline);
      else off.fillText(text, PAD + size * 0.02, PAD + size * 0.82);
      const pixels = off.getImageData(0, 0, width, height).data;
      dots = [];
      const threshold = settings.threshold ?? 0.5;
      const jitter = settings.jitter ?? 0;
      let row = 0;
      for (let cy = 0; cy + gap <= height; cy += gap, row++) {
        const shift = settings.stagger && row % 2 ? gap / 2 : 0;
        for (let cx = shift; cx + gap <= width; cx += gap) {
          // How much of the cell the letters cover, 0 to 1
          let cover = 0;
          if (settings.sample === "point") {
            cover = pixels[(Math.floor(cy) * width + Math.floor(cx)) * 4 + 3] / 255;
          } else {
            let sum = 0;
            let count = 0;
            for (let y = Math.floor(cy); y < Math.floor(cy + gap); y++) {
              for (let x = Math.floor(cx); x < Math.floor(cx + gap); x++) {
                sum += pixels[(y * width + x) * 4 + 3];
                count++;
              }
            }
            cover = count ? sum / count / 255 : 0;
          }
          if (cover <= threshold) continue;
          const x = cx + gap / 2 + (hash(cx, cy) - 0.5) * 2 * jitter * gap;
          const y = cy + gap / 2 + (hash(cy, cx) - 0.5) * 2 * jitter * gap;
          const r = settings.sizeByCover ? radius * Math.min(1, Math.sqrt(cover) * 1.1) : radius;
          dots.push({ x, y, hx: x, hy: y, vx: 0, vy: 0, r });
        }
      }
      return true;
    };

    /** One frame: each dot pushed out of the pointer's circle and pulled home; true while any is still moving */
    const draw = () => {
      context.clearRect(0, 0, width, height);
      context.fillStyle = color;
      let moving = false;
      for (const d of dots) {
        const dx = d.x - pointer.x;
        const dy = d.y - pointer.y;
        const dist = Math.hypot(dx, dy) || 1;
        const near = pointer.on && dist < 80 ? 1 - dist / 80 : 0;
        d.vx = (d.vx + (dx / dist) * near * 4 + (d.hx - d.x) * 0.12) * 0.5;
        d.vy = (d.vy + (dy / dist) * near * 4 + (d.hy - d.y) * 0.12) * 0.5;
        d.x += d.vx;
        d.y += d.vy;
        const away = Math.hypot(d.x - d.hx, d.y - d.hy);
        if (away > 0.3 || Math.abs(d.vx) + Math.abs(d.vy) > 0.02) moving = true;
        context.globalAlpha = Math.max(rest - 0.4, rest - away / 60);
        context.beginPath();
        context.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        context.fill();
      }

      // The glow: the dots copied, blurred, and laid back over themselves lighter, at the canvas's own pixels
      if (glowCopy && settings.glow) {
        glowCopy.width = canvas.width;
        glowCopy.height = canvas.height;
        glowCopy.getContext("2d")?.drawImage(canvas, 0, 0);
        context.save();
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.globalAlpha = 0.7;
        context.globalCompositeOperation = "lighter";
        context.filter = `blur(${settings.glow * (window.devicePixelRatio || 1)}px)`;
        context.drawImage(glowCopy, 0, 0);
        context.restore();
      }
      return moving || pointer.on;
    };

    const loop = () => {
      frame = draw() ? requestAnimationFrame(loop) : 0;
    };
    const start = () => {
      if (!frame) frame = requestAnimationFrame(loop);
    };

    let live = true;
    let loaded = false;
    const setup = () => {
      if (live && loaded && build()) draw();
    };
    // The title's font has to be there before the letters are drawn, or they'd flash in another. Asked for by name, as
    // a font that only a canvas uses isn't loaded by the page; if it can't be, the letters are drawn in the fallback
    const face = getComputedStyle(canvas);
    document.fonts
      .load(`${face.fontWeight} 16px ${face.fontFamily}`, text)
      .catch(() => [])
      .then(() => document.fonts.ready)
      .then(() => {
        loaded = true;
        setup();
      });
    const resizer = new ResizeObserver(setup);
    const room = roomOf(canvas);
    if (room) resizer.observe(room);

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
    // A finger: it pushes from where it first touches, and lets go when lifted; a mouse lets go when it leaves
    const lift = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") leave();
    };
    canvas.addEventListener("pointerdown", move);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", lift);
    canvas.addEventListener("pointercancel", leave);
    canvas.addEventListener("pointerleave", leave);

    return () => {
      live = false;
      cancelAnimationFrame(frame);
      resizer.disconnect();
      canvas.removeEventListener("pointerdown", move);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", lift);
      canvas.removeEventListener("pointercancel", leave);
      canvas.removeEventListener("pointerleave", leave);
    };
  }, [text, gridKey]);

  // `push` is only CSS: without it the canvas takes no pointer, so nothing ever pushes the dots
  return <canvas ref={ref} className={styles.canvas} data-push={push || undefined} aria-hidden="true" />;
}
