"use client";

import { useEffect, useRef } from "react";
import styles from "./particle-text.module.css";

/** The flow field's direction at a point, as the still flow field's (particles.tsx) */
function flowAngle(x: number, y: number) {
  return (Math.sin(x * 0.02) + Math.cos(y * 0.03) + Math.sin((x + y) * 0.01)) * Math.PI * 0.7;
}

export type TextMode = "matrix" | "settle" | "repel" | "flow";

/** Steady attract styles: each dot's place follows from its home and the pointer alone, eased to with no bounce */
const STEADY = {
  // A short pull, strongest right by the pointer
  gentle: { reach: 90, ease: 0.25 },
  // A deeper pull, strongest midway, so the dots crowd in round the pointer without ever reaching it
  well: { reach: 130, ease: 0.25 },
  // The dots near the pointer gathered onto a ring round it, leaving it clear
  halo: { reach: 110, ease: 0.25 },
  // A slight pull from far off, so the whole word leans towards the pointer
  lean: { reach: 260, ease: 0.2 },
  // As gentle, but slow to follow, so the pull trails behind the pointer
  lag: { reach: 100, ease: 0.06 },
  // As well, with the gathered dots shrinking, so the crowd stays fine rather than a blob
  shrink: { reach: 130, ease: 0.25 },
  // As well, with the gathered dots swelling, a bright spot under the pointer
  swell: { reach: 130, ease: 0.25 },
} as const;

export type SteadyStyle = keyof typeof STEADY;

/** How the pointer moves the dots in `repel` */
export type RepelEffect =
  | "push"
  | "spring"
  | "swirl"
  | "lens"
  | "blow"
  | "ripple"
  | "attract"
  | `steady-${SteadyStyle}`;

/** Room round the letters, in px, so dots pushed past their edges are still drawn */
const PAD = 32;

/**
 * A big title drawn as particles living inside its letters, on a canvas. The letters are drawn once off screen in the
 * title's own font, and every pixel they cover is a place a particle can be. `matrix`: a dot on every fourth pixel,
 * still. `settle`: the dots fly in from all over and settle into the letters when it scrolls into view; click to see it
 * again. `repel`: the matrix's dots moved by the pointer, in one of several ways (`effect`). `flow`: particles stream
 * along a flow field, kept inside the letters, over a faint fill of them. Decoration only: the page's real title is
 * beside it for screen readers.
 */
export function ParticleText({ text, mode, effect = "push" }: { text: string; mode: TextMode; effect?: RepelEffect }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const color = getComputedStyle(canvas).color;
    let width = 0;
    let height = 0;
    // Where the letters are: a target for each sampled pixel, and a lookup of every covered pixel
    let targets: { x: number; y: number }[] = [];
    let inside = new Uint8Array(0);
    let letters: HTMLCanvasElement | null = null;

    type Dot = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; delay: number; grow: number };
    let dots: Dot[] = [];
    type Streak = { trail: { x: number; y: number }[]; age: number; life: number };
    let streaks: Streak[] = [];
    type Ripple = { x: number; y: number; r: number };
    let ripples: Ripple[] = [];
    let lastRipple = 0;
    const pointer = { x: -9999, y: -9999, on: false };
    let frame = 0;
    let tick = 0;

    const isInside = (x: number, y: number) => {
      const ix = Math.round(x);
      const iy = Math.round(y);
      return ix >= 0 && iy >= 0 && ix < width && iy < height && inside[iy * width + ix] === 1;
    };

    const someTarget = () => targets[Math.floor(Math.random() * targets.length)];

    const newStreak = (): Streak => {
      const t = someTarget();
      return { trail: [{ x: t.x, y: t.y }], age: 0, life: 40 + Math.random() * 80 };
    };

    /** Draws and samples the letters; false when they can't be measured (the canvas off the page, as during a reload) */
    const build = () => {
      if (!canvas.isConnected) return false;
      const style = getComputedStyle(canvas);
      const size = parseFloat(style.fontSize);
      const ratio = window.devicePixelRatio || 1;
      const font = `${style.fontWeight} ${size}px ${style.fontFamily}`;

      // As wide as the letters as drawn, which can reach past the text's own width (a heavy s does), and as tall as
      // the line, with the room round them for pushed dots
      context.font = font;
      const box = context.measureText(text);
      const inkRight = Math.max(box.width, box.actualBoundingBoxRight || 0);
      const w = Math.ceil(inkRight + size * 0.06) + PAD * 2;
      const h = Math.ceil(size * 1.05) + PAD * 2;
      if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return false;
      width = w;
      height = h;
      canvas.style.setProperty("--w", `${width}px`);
      canvas.style.setProperty("--h", `${height}px`);
      canvas.style.setProperty("--pad", `${PAD}px`);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      // The letters, off screen, at 1:1, to sample
      letters = document.createElement("canvas");
      letters.width = width;
      letters.height = height;
      const off = letters.getContext("2d", { willReadFrequently: true })!;
      off.font = font;
      off.textBaseline = "alphabetic";
      off.fillStyle = color;
      off.fillText(text, PAD + size * 0.02, PAD + size * 0.82);
      const pixels = off.getImageData(0, 0, width, height).data;
      inside = new Uint8Array(width * height);
      targets = [];
      const gap = mode === "flow" ? 1 : 4;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const covered = pixels[(y * width + x) * 4 + 3] > 128;
          if (covered) inside[y * width + x] = 1;
          if (covered && x % gap === 0 && y % gap === 0) targets.push({ x, y });
        }
      }

      dots = targets.map((t) => ({
        tx: t.x,
        ty: t.y,
        x: mode === "settle" ? Math.random() * width : t.x,
        y: mode === "settle" ? Math.random() * height : t.y,
        vx: 0,
        vy: 0,
        delay: Math.random() * 30,
        grow: 1,
      }));
      streaks =
        mode === "flow" && targets.length > 0
          ? Array.from({ length: Math.round(targets.length / 70) }, newStreak)
          : [];
      ripples = [];
      tick = 0;
      return true;
    };

    /** A steady attract: the dot's place worked out from its home and the pointer, then eased to; true while moving */
    const steady = (d: Dot, style: SteadyStyle) => {
      const { reach, ease } = STEADY[style];
      const dx = pointer.x - d.tx;
      const dy = pointer.y - d.ty;
      const dist = Math.hypot(dx, dy) || 1;
      const near = pointer.on && dist < reach ? 1 - dist / reach : 0;

      // How far towards the pointer the dot sits, never past it
      let pull = 0;
      if (style === "gentle" || style === "lag") pull = Math.min(dist * 0.9, near * near * 20);
      else if (style === "well" || style === "shrink" || style === "swell") pull = dist * 0.6 * near;
      else if (style === "lean") pull = Math.min(dist * 0.5, near * 16);
      else if (style === "halo") pull = (dist - 22) * near;

      const gx = d.tx + (dx / dist) * pull;
      const gy = d.ty + (dy / dist) * pull;
      const grow = style === "shrink" ? 1 - near * 0.55 : style === "swell" ? 1 + near * near * 1.6 : 1;
      d.x += (gx - d.x) * ease;
      d.y += (gy - d.y) * ease;
      d.grow += (grow - d.grow) * ease;
      return Math.hypot(gx - d.x, gy - d.y) > 0.2 || Math.abs(grow - d.grow) > 0.01;
    };

    /** One step of the pointer's effect on a dot; true while the dot is still on the move */
    const repel = (d: Dot) => {
      if (effect.startsWith("steady-")) return steady(d, effect.slice(7) as SteadyStyle);

      const dx = d.x - pointer.x;
      const dy = d.y - pointer.y;
      const dist = Math.hypot(dx, dy) || 1;
      const reach = 80;
      const near = pointer.on && dist < reach ? 1 - dist / reach : 0;
      let fx = 0;
      let fy = 0;
      // How hard the dot is pulled home, and how much of its speed it keeps each frame
      let spring = 0.12;
      let keep = 0.7;

      if (effect === "push") {
        // Moved straight out of a circle round the pointer, no bounce
        fx = (dx / dist) * near * 4;
        fy = (dy / dist) * near * 4;
        keep = 0.5;
      } else if (effect === "spring") {
        // Knocked away and wobbling back, like jelly
        fx = (dx / dist) * near * 3;
        fy = (dy / dist) * near * 3;
        spring = 0.05;
        keep = 0.88;
      } else if (effect === "swirl") {
        // Turned round the pointer, a whirlpool, a little outwards too
        fx = (-dy / dist) * near * 3 + (dx / dist) * near * 0.8;
        fy = (dx / dist) * near * 3 + (dy / dist) * near * 0.8;
        spring = 0.06;
        keep = 0.85;
      } else if (effect === "blow") {
        // Blown off like dust, scattering at random, and drifting slowly home
        fx = (dx / dist) * near * 5 + (Math.random() - 0.5) * near * 6;
        fy = (dy / dist) * near * 5 + (Math.random() - 0.5) * near * 6;
        spring = 0.012;
        keep = 0.92;
      } else if (effect === "attract") {
        // Drawn in towards the pointer, gathering round it
        fx = (-dx / dist) * near * 2.2;
        fy = (-dy / dist) * near * 2.2;
        spring = 0.05;
        keep = 0.8;
      } else if (effect === "ripple") {
        // Rings spread out from the pointer as it moves, each dot bobbing out and back as a ring passes
        for (const ring of ripples) {
          const rx = d.tx - ring.x;
          const ry = d.ty - ring.y;
          const rd = Math.hypot(rx, ry) || 1;
          const off = rd - ring.r;
          if (Math.abs(off) < 18) {
            const wave = Math.cos((off / 18) * (Math.PI / 2)) * Math.max(0, 1 - ring.r / 220) * 3;
            fx += (rx / rd) * wave;
            fy += (ry / rd) * wave;
          }
        }
        spring = 0.1;
        keep = 0.75;
      }

      if (effect === "lens") {
        // Not moved: the dots swell under the pointer, as through a magnifying glass
        const lensNear = pointer.on ? Math.max(0, 1 - Math.hypot(d.tx - pointer.x, d.ty - pointer.y) / 90) : 0;
        const target = 1 + lensNear * lensNear * 2.6;
        d.grow += (target - d.grow) * 0.2;
        return Math.abs(target - d.grow) > 0.01;
      }

      d.vx = (d.vx + fx + (d.tx - d.x) * spring) * keep;
      d.vy = (d.vy + fy + (d.ty - d.y) * spring) * keep;
      d.x += d.vx;
      d.y += d.vy;
      return Math.abs(d.vx) + Math.abs(d.vy) > 0.02 || Math.hypot(d.x - d.tx, d.y - d.ty) > 0.3;
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      context.fillStyle = color;
      tick++;

      if (mode === "flow") {
        // A faint fill of the letters, so the word reads, with the particles bright over it
        if (letters) {
          context.globalAlpha = 0.14;
          context.drawImage(letters, 0, 0);
        }
        context.strokeStyle = color;
        context.lineWidth = 1.2;
        context.lineCap = "round";
        for (const s of streaks) {
          const head = s.trail[s.trail.length - 1];
          const a = flowAngle(head.x, head.y);
          const next = { x: head.x + Math.cos(a) * 1.6, y: head.y + Math.sin(a) * 1.6 };
          s.age++;
          if (!isInside(next.x, next.y) || s.age > s.life) Object.assign(s, newStreak());
          else {
            s.trail.push(next);
            if (s.trail.length > 10) s.trail.shift();
          }
          const fade = Math.min(1, s.age / 10, (s.life - s.age) / 10);
          context.globalAlpha = 0.9 * fade;
          context.beginPath();
          s.trail.forEach((p, i) => (i ? context.lineTo(p.x, p.y) : context.moveTo(p.x, p.y)));
          context.stroke();
        }
        return true;
      }

      for (const ring of ripples) ring.r += 3;
      ripples = ripples.filter((ring) => ring.r < 220);

      let moving = ripples.length > 0;
      for (const d of dots) {
        if (mode === "repel") {
          if (repel(d)) moving = true;
        } else if (mode === "settle" && tick > d.delay) {
          d.x += (d.tx - d.x) * 0.07;
          d.y += (d.ty - d.y) * 0.07;
          if (Math.hypot(d.x - d.tx, d.y - d.ty) > 0.3) moving = true;
        } else if (mode === "settle") moving = true;
        const off = Math.hypot(d.x - d.tx, d.y - d.ty);
        context.globalAlpha = mode === "matrix" ? 0.9 : Math.min(1, Math.max(0.5, 0.9 - off / 60) * (0.85 + d.grow * 0.15));
        context.beginPath();
        context.arc(d.x, d.y, 1.35 * d.grow, 0, Math.PI * 2);
        context.fill();
      }
      return moving || pointer.on;
    };

    const loop = () => {
      const more = draw();
      frame = more ? requestAnimationFrame(loop) : 0;
    };
    const start = () => {
      if (!frame) frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    let visible = false;
    const setup = () => {
      if (!build()) return;
      draw();
      if (visible) start();
    };

    // The title's font has to be there before the letters are drawn
    let live = true;
    document.fonts.ready.then(() => live && setup());

    const resizer = new ResizeObserver(() => live && setup());
    if (canvas.parentElement) resizer.observe(canvas.parentElement);
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    watcher.observe(canvas);

    const move = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      pointer.on = true;
      if (effect === "ripple" && mode === "repel" && performance.now() - lastRipple > 90) {
        ripples.push({ x: pointer.x, y: pointer.y, r: 0 });
        lastRipple = performance.now();
      }
      if (mode === "repel") start();
    };
    const leave = () => {
      pointer.on = false;
    };
    // Settle replays on a click: scatter the dots and let them fly back
    const replay = () => {
      if (mode !== "settle") return;
      for (const d of dots) {
        d.x = Math.random() * width;
        d.y = Math.random() * height;
      }
      tick = 0;
      start();
    };
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("click", replay);

    return () => {
      live = false;
      stop();
      resizer.disconnect();
      watcher.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("click", replay);
    };
  }, [text, mode, effect]);

  return <canvas ref={ref} className={styles.canvas} data-mode={mode} aria-hidden="true" />;
}
