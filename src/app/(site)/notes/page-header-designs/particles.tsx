"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import styles from "./particles.module.css";

/**
 * Still particle fields for the heading designs, drawn as SVG. Each is seeded, so it's the same field on every load.
 * All in the link blue (currentColor), only their opacity varying. The page is sent with the drawings empty, at their
 * full size, and the browser fills them in: sent whole, their 21,000 dots made it 5MB.
 */

const never = () => () => {};

/** Whether we're in the browser, past the page as it was sent: when the particles are drawn */
const useDrawn = () => useSyncExternalStore(never, () => true, () => false);

/** A small seeded random source (mulberry32): the same seed gives the same numbers */
function random(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Two numbers from a bell curve round 0, for a cloud that's thick in the middle and thins out */
function gaussian(rand: () => number) {
  const u = Math.max(rand(), 1e-9);
  const v = rand();
  const r = Math.sqrt(-2 * Math.log(u));
  return [r * Math.cos(2 * Math.PI * v), r * Math.sin(2 * Math.PI * v)];
}

/** The flow field's direction at a point: a few slow waves added together, so neighbours flow alike */
export function flowAngle(x: number, y: number) {
  return (Math.sin(x * 0.006) + Math.cos(y * 0.014) + Math.sin((x + y) * 0.003)) * Math.PI * 0.6;
}

const W = 960;
const H = 220;

type Dot = { x: number; y: number; r: number; o: number };

/** A cloud of particles, thickest at the right and thinning out towards the title */
function cloud(): Dot[] {
  const rand = random(7);
  return Array.from({ length: 700 }, () => {
    const [gx, gy] = gaussian(rand);
    const x = 780 + gx * 170;
    const y = 110 + gy * 55;
    const d = Math.hypot((x - 780) / 170, (y - 110) / 55);
    return { x, y, r: 0.5 + rand() * 1.3, o: Math.max(0.08, 0.9 - d * 0.35) };
  });
}

/** Particles traced along a flow field, each leaving a fading trail of dots */
function flow(): Dot[] {
  const rand = random(11);
  const dots: Dot[] = [];
  for (let i = 0; i < 150; i++) {
    let x = 300 + rand() * 700;
    let y = rand() * H;
    for (let step = 0; step < 34; step++) {
      const a = flowAngle(x, y);
      x += Math.cos(a) * 5;
      y += Math.sin(a) * 5;
      dots.push({ x, y, r: 0.9, o: (step / 34) * 0.8 });
    }
  }
  return dots;
}

/** A galaxy: three arms winding out from a bright core at the right */
function spiral(): Dot[] {
  const rand = random(3);
  return Array.from({ length: 900 }, (_, i) => {
    const arm = i % 3;
    const t = rand();
    const angle = (arm * 2 * Math.PI) / 3 + t * 3.6 * Math.PI;
    const [jx, jy] = gaussian(rand);
    const radius = t * 190;
    const x = 790 + Math.cos(angle) * radius + jx * (6 + t * 14);
    const y = 110 + (Math.sin(angle) * radius + jy * (6 + t * 14)) * 0.42;
    return { x, y, r: 0.5 + rand() * (1.4 - t), o: 0.95 - t * 0.7 };
  });
}

/** A halftone: a grid of dots growing from nothing at the left to large at the right, as print does a gradient */
function halftone(): Dot[] {
  const dots: Dot[] = [];
  for (let x = 6; x < W; x += 12) {
    for (let y = 6; y < H; y += 12) {
      const along = Math.max(0, (x - 320) / (W - 320));
      const fall = 1 - Math.abs(y - H / 2) / (H / 2);
      const r = along * (0.6 + fall * 0.6) * 4.2;
      if (r > 0.35) dots.push({ x, y, r, o: 0.55 });
    }
  }
  return dots;
}

/** Twinkling stars: scattered dots of different sizes, some of them flickering */
function stars(): (Dot & { twinkle: number | null })[] {
  const rand = random(19);
  return Array.from({ length: 260 }, () => ({
    x: rand() * W,
    y: rand() * H,
    r: rand() < 0.08 ? 1.6 + rand() : 0.5 + rand() * 0.8,
    o: 0.25 + rand() * 0.65,
    twinkle: rand() < 0.35 ? rand() * 4 : null,
  }));
}

/** Points with a faint line between each pair that's close: a constellation */
function constellation() {
  const rand = random(5);
  const points = Array.from({ length: 70 }, () => ({ x: 360 + rand() * 600, y: rand() * H }));
  const lines: { a: (typeof points)[number]; b: (typeof points)[number]; o: number }[] = [];
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      const d = Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y);
      if (d < 95) lines.push({ a: points[i], b: points[j], o: (1 - d / 95) * 0.5 });
    }
  }
  return { points, lines };
}

export type FieldKind = "cloud" | "flow" | "spiral" | "halftone" | "stars" | "constellation";

/** A still field behind a heading, filling it, its left side faded so the title stays clear */
export function ParticleField({ kind, className }: { kind: FieldKind; className?: string }) {
  const drawn = useDrawn();
  const still = { cloud, flow, spiral, halftone, stars: null, constellation: null }[kind];
  const dots = drawn && still ? still() : null;

  return (
    <svg
      className={cn(styles.field, className)}
      data-kind={kind}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden="true"
    >
      {dots?.map((dot, i) => (
        <circle key={i} cx={dot.x.toFixed(1)} cy={dot.y.toFixed(1)} r={dot.r.toFixed(2)} opacity={dot.o.toFixed(2)} />
      ))}
      {drawn &&
        kind === "stars" &&
        stars().map((star, i) => (
          <circle
            key={i}
            cx={star.x.toFixed(1)}
            cy={star.y.toFixed(1)}
            r={star.r.toFixed(2)}
            opacity={star.o.toFixed(2)}
            className={star.twinkle === null ? undefined : styles.twinkle}
            style={star.twinkle === null ? undefined : ({ "--delay": `${star.twinkle.toFixed(2)}s` } as React.CSSProperties)}
          />
        ))}
      {drawn &&
        kind === "constellation" &&
        (() => {
          const { points, lines } = constellation();
          return (
            <>
              {lines.map((line, i) => (
                <line
                  key={i}
                  x1={line.a.x.toFixed(1)}
                  y1={line.a.y.toFixed(1)}
                  x2={line.b.x.toFixed(1)}
                  y2={line.b.y.toFixed(1)}
                  className={styles.link}
                  opacity={line.o.toFixed(2)}
                />
              ))}
              {points.map((point, i) => (
                <circle key={i} cx={point.x.toFixed(1)} cy={point.y.toFixed(1)} r="1.8" />
              ))}
            </>
          );
        })()}
    </svg>
  );
}

/** Particles streaming off the end of the title, spreading and thinning as they go; sits inline after the title */
export function TitleTrail() {
  const drawn = useDrawn();
  const rand = random(23);
  const dots = Array.from({ length: drawn ? 160 : 0 }, () => {
    const t = rand() ** 1.6;
    const [, gy] = gaussian(rand);
    return { x: 4 + t * 230, y: 20 + gy * (1.5 + t * 9), r: 1.6 - t * 1.1, o: 0.95 - t * 0.85 };
  });
  return (
    <svg className={styles.trail} viewBox="0 0 240 40" aria-hidden="true">
      {dots.map((dot, i) => (
        <circle key={i} cx={dot.x.toFixed(1)} cy={dot.y.toFixed(1)} r={dot.r.toFixed(2)} opacity={dot.o.toFixed(2)} />
      ))}
    </svg>
  );
}

export type DissolveProps = {
  /** The field's seed: the same seed, the same breakup */
  seed?: number;
  /** How far along the solid line runs before it breaks up, 0 to 1 (from the middle, for `from="center"`) */
  start?: number;
  /** Where the line is solid: at the left, breaking up to the right, or in the middle, breaking up to both ends */
  from?: "left" | "center";
  /** The solid line's colour: the link blue, or the border grey */
  solid?: "blue" | "grey";
  /** How far the particles stray from the line as it breaks up, in px */
  spread?: number;
  /** How many particles: 1 as designed, more for a finer, thicker breakup */
  density?: number;
  /** The particles' size: 1 as designed */
  size?: number;
};

/** A closing rule that runs solid, then breaks up into particles drifting apart */
export function DissolveRule({
  seed = 31,
  start = 0.25,
  from = "left",
  solid = "blue",
  spread = 9,
  density = 1,
  size = 1,
}: DissolveProps) {
  const drawn = useDrawn();
  const rand = random(seed);
  const dots: Dot[] = [];
  const step = 1.5 / density;
  for (let x = 0; drawn && x < W; x += step) {
    // How far into the breakup this point is, 0 where the line ends to 1 at the far end
    const reach = from === "left" ? x / W : Math.abs(x - W / 2) / (W / 2);
    const u = (reach - start) / (1 - start);
    if (u < 0) continue;
    if (rand() > 0.95 - u * 0.85) continue;
    const [, gy] = gaussian(rand);
    dots.push({ x, y: 12 + gy * u * spread, r: (0.7 + rand() * 0.5) * size * (1 - u * 0.35), o: 0.85 - u * 0.65 });
  }
  const solidLine =
    from === "left" ? { x1: 0, x2: W * start } : { x1: W / 2 - (W / 2) * start, x2: W / 2 + (W / 2) * start };
  return (
    <svg
      className={styles.rule}
      data-solid={solid}
      viewBox={`0 0 ${W} 24`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <line x1={solidLine.x1} y1="12" x2={solidLine.x2} y2="12" className={styles.ruleLine} />
      {dots.map((dot, i) => (
        <circle key={i} cx={dot.x.toFixed(1)} cy={dot.y.toFixed(1)} r={dot.r.toFixed(2)} opacity={dot.o.toFixed(2)} />
      ))}
    </svg>
  );
}
