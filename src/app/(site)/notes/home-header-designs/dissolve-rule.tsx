import { cn } from "@/lib/utils";
import styles from "./dissolve-rule.module.css";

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

/** A number from a bell curve round 0, for particles thick near the line and thinning out */
function gaussian(rand: () => number) {
  const u = Math.max(rand(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

const W = 960;

type Dot = { x: number; y: number; r: number; o: number };

// The particles, worked out once: a fixed seed, so it's the same rule on every page and every load
const dots: Dot[] = (() => {
  const rand = random(31);
  const list: Dot[] = [];
  for (let x = 0; x < W; x += 1.5) {
    const t = x / W;
    if (t < 0.25) continue;
    const keep = t < 0.45 ? 0.9 : 1.15 - t;
    if (rand() > keep) continue;
    list.push({ x, y: 12 + gaussian(rand) * (t - 0.25) * 9, r: 0.7 + rand() * 0.5, o: Math.min(1, 1.3 - t) * 0.8 });
  }
  return list;
})();

/**
 * The rule that was under a page's heading when these were compared: solid in the link blue for its first quarter, then breaking up into particles that
 * drift apart and fade towards the right (/notes/page-header-designs). Decoration, hidden from screen readers.
 */
export function DissolveRule({ className }: { className?: string }) {
  // Across in percentages, with no viewBox, so the rule stretches to any width while the dots stay round
  return (
    <svg className={cn(styles.rule, className)} aria-hidden="true">
      <line x1="0" y1="12" x2="25%" y2="12" className={styles.line} />
      {dots.map((dot, i) => (
        <circle
          key={i}
          cx={`${((dot.x / W) * 100).toFixed(2)}%`}
          cy={dot.y.toFixed(1)}
          r={dot.r.toFixed(2)}
          opacity={dot.o.toFixed(2)}
        />
      ))}
    </svg>
  );
}
