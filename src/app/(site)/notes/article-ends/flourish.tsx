import { ease, isLit, PITCH, radiusAt } from "@/lib/dots";
import { cn } from "@/lib/utils";
import styles from "./flourish.module.css";

export type FlourishDesign = "dots" | "rule" | "wave" | "sparkle" | "hills" | "logo";

/** How dense the dots are at one place, 0 to 1: `x` in dots from the middle, `y` in dots from the top, both whole */
type Drawing = { cols: number; rows: number; at: (x: number, y: number) => number };

/** My logo, one character a dot */
const J = [
  "#############",
  "#############",
  "#############",
  "#############",
  ".....#####...",
  ".....#####...",
  ".....######..",
  "......#####..",
  "......#####..",
  "#####.#####..",
  "###########..",
  "###########..",
  "##########...",
  "########.....",
];

/** 1 within `near` dots of the middle, thinning out to nothing at `far` */
const thin = (x: number, near: number, far: number) => ease(Math.min(1, Math.max(0, (far - Math.abs(x)) / (far - near))));

const DRAWINGS: Record<FlourishDesign, Drawing> = {
  // three round dots, each of dots
  dots: {
    cols: 41,
    rows: 5,
    at: (x, y) => {
      const nearest = Math.round(Math.max(-1, Math.min(1, x / 16))) * 16;
      return Math.hypot(x - nearest, y - 2) < 2.3 ? 1 : 0;
    },
  },
  // a line either side of a diamond
  rule: {
    cols: 121,
    rows: 9,
    at: (x, y) => {
      const out = Math.abs(x) + Math.abs(y - 4);
      if (out <= 4) return out <= 1 ? 0 : 1;
      return y === 4 && Math.abs(x) > 8 ? thin(x, 14, 61) : 0;
    },
  },
  // a ripple, dying away
  wave: {
    cols: 121,
    rows: 13,
    at: (x, y) => (Math.abs(y - 6 - 5 * thin(x, 0, 62) * Math.cos(x / 4.6)) < 0.9 ? thin(x, 22, 62) : 0),
  },
  // a star with four points, and a small one either side
  sparkle: {
    cols: 61,
    rows: 15,
    at: (x, y) => {
      const star = (across: number, down: number, size: number) =>
        Math.sqrt(Math.abs(across)) + Math.sqrt(Math.abs(down)) <= Math.sqrt(size);
      return star(x, y - 7, 8) || star(Math.abs(x) - 20, y - 7, 4) ? 1 : 0;
    },
  },
  // the footer's old hills, very small: three crests, the nearest lowest, each a line with a few dots under it
  hills: {
    cols: 111,
    rows: 16,
    at: (x, y) => {
      const crests = [
        { middle: 4, top: 8, wide: 30 },
        { middle: -22, top: 4, wide: 17 },
        { middle: 25, top: 1, wide: 20 },
      ];
      for (const { middle, top, wide } of crests) {
        const crest = Math.round(top + (14 - top) * (1 - Math.exp(-(((x - middle) / wide) ** 2))));
        if (y === crest) return thin(x, 34, 56);
        if (y > crest) return 0.4 * Math.exp(-(y - crest) * 0.3) * thin(x, 20, 50);
      }
      return 0;
    },
  },
  logo: { cols: 13, rows: 14, at: (x, y) => (J[y][x + 6] === "#" ? 1 : 0) },
};

/** A small picture in dots, in the middle of the column, to end an article with. Only decoration */
export function Flourish({ design, className }: { design: FlourishDesign; className?: string }) {
  const { cols, rows, at } = DRAWINGS[design];
  const half = (cols - 1) / 2;
  const radius = radiusAt(0, 1, false);
  let path = "";
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (!isLit(at(col - half, row), col, row)) continue;
      path += `M${(col + 0.5 - radius).toFixed(2)} ${row + 0.5}a${radius} ${radius} 0 1 0 ${2 * radius} 0a${radius} ${radius} 0 1 0 ${-2 * radius} 0`;
    }
  }
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${cols} ${rows}`}
      width={cols * PITCH}
      height={rows * PITCH}
      className={cn(styles.flourish, className)}
    >
      <path d={path} />
    </svg>
  );
}
