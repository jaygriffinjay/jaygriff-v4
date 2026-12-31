"use client";

import { DotCanvas, type Density } from "@/components/site/dot-canvas";

const ease = (t: number) => {
  const held = Math.min(1, Math.max(0, t));
  return held * held * (3 - 2 * held);
};

/** Where the dots are thick. All of them are the page's fade, turned some other way */
const DENSITIES = {
  /** solid at the right, nothing at the left */
  right: (_, __, x) => ease(x),
  /** solid at the left, nothing at the right */
  left: (_, __, x) => ease(1 - x),
  /** solid in the middle, thinning out all round */
  round: (_, y, x) => ease(1.25 - Math.hypot(x - 0.5, y - 0.5) * 2.5),
  /** solid at the bottom */
  bottom: (_, y) => ease(y * 1.25 - 0.3),
  /** solid at the top left, nothing at the bottom right */
  corner: (_, y, x) => ease(1.15 - (x + y) * 0.62),
  /** solid over the first third, then breaking up slowly */
  dissolve: (_, __, x) => ease(1.45 - x * 1.45),
} satisfies Record<string, Density>;

export type Fade = keyof typeof DENSITIES;

/** The page's fade in dots, in the text colour, thickening one way or another */
export function Fade({ to, className }: { to: Fade; className?: string }) {
  return <DotCanvas density={DENSITIES[to]} closing className={className} />;
}
