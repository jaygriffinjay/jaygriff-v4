"use client";

import { useEffect, useRef } from "react";
import styles from "./particle-canvas.module.css";

/** The flow field's direction at a point, as the still flow field's (particles.tsx) */
function flowAngle(x: number, y: number) {
  return (Math.sin(x * 0.006) + Math.cos(y * 0.014) + Math.sin((x + y) * 0.003)) * Math.PI * 0.6;
}

/**
 * A live particle field behind a heading, on a canvas filling it. `drift`: particles carried slowly along a flow
 * field, fading in and out. `repel`: a dot grid that parts round the pointer and settles back. In the link blue. They
 * move with reduced motion too, for now. Stops drawing while off screen.
 */
export function ParticleCanvas({ kind }: { kind: "drift" | "repel" }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const context = canvas?.getContext("2d");
    if (!canvas || !host || !context) return;

    // Moving with reduced motion too, as this is a test page; false makes drift one still frame and the grid stay put
    const still = false;
    const color = getComputedStyle(canvas).color;
    let width = 0;
    let height = 0;

    type Particle = { x: number; y: number; age: number; life: number };
    let particles: Particle[] = [];
    type Point = { hx: number; hy: number; x: number; y: number };
    let grid: Point[] = [];
    const pointer = { x: -9999, y: -9999 };

    const spawn = (anywhere: boolean): Particle => ({
      x: anywhere ? Math.random() * width : Math.random() * width * 0.3 + width * 0.25,
      y: Math.random() * height,
      age: anywhere ? Math.random() * 200 : 0,
      life: 160 + Math.random() * 200,
    });

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      width = host.clientWidth;
      height = host.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (kind === "drift") particles = Array.from({ length: Math.round(width / 5) }, () => spawn(true));
      else {
        grid = [];
        for (let x = 8; x < width; x += 16) for (let y = 8; y < height; y += 16) grid.push({ hx: x, hy: y, x, y });
      }
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      context.fillStyle = color;
      if (kind === "drift") {
        for (const p of particles) {
          if (!still) {
            const a = flowAngle(p.x, p.y);
            p.x += Math.cos(a) * 0.45;
            p.y += Math.sin(a) * 0.45;
            p.age++;
            if (p.age > p.life || p.x < 0 || p.x > width || p.y < 0 || p.y > height) Object.assign(p, spawn(false));
          }
          // In and out over its life, fully there in the middle
          const t = p.age / p.life;
          context.globalAlpha = Math.min(1, t * 4, (1 - t) * 4) * 0.8;
          context.beginPath();
          context.arc(p.x, p.y, 1.1, 0, Math.PI * 2);
          context.fill();
        }
      } else {
        for (const p of grid) {
          const dx = p.hx - pointer.x;
          const dy = p.hy - pointer.y;
          const d = Math.hypot(dx, dy);
          // Pushed out from the pointer within 90px, then eased back home
          const push = d < 90 && !still ? (1 - d / 90) * 26 : 0;
          const tx = p.hx + (d ? (dx / d) * push : 0);
          const ty = p.hy + (d ? (dy / d) * push : 0);
          p.x += (tx - p.x) * 0.15;
          p.y += (ty - p.y) * 0.15;
          context.globalAlpha = 0.35 + Math.min(0.55, Math.hypot(p.x - p.hx, p.y - p.hy) / 30);
          context.beginPath();
          context.arc(p.x, p.y, 1.1, 0, Math.PI * 2);
          context.fill();
        }
      }
    };

    let frame = 0;
    let running = false;
    const loop = () => {
      draw();
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running) return;
      running = true;
      if (still) draw();
      else loop();
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    resize();
    const resizer = new ResizeObserver(() => {
      resize();
      if (still) draw();
    });
    resizer.observe(host);
    const watcher = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    watcher.observe(host);

    const move = (event: PointerEvent) => {
      const box = host.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
    };
    const leave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);

    return () => {
      stop();
      resizer.disconnect();
      watcher.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
    };
  }, [kind]);

  return <canvas ref={ref} className={styles.canvas} data-kind={kind} aria-hidden="true" />;
}
