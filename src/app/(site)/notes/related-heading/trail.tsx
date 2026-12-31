"use client";

import { DotCanvas } from "@/components/site/dot-canvas";

/** Thinning out to the right */
const along = (_: number, __: number, x: number) => 0.45 * (1 - x) ** 1.5;

/** A band of dots running on from the heading */
export function Trail({ className }: { className?: string }) {
  return <DotCanvas density={along} className={className} />;
}
