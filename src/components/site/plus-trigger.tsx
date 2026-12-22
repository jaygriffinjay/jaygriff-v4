"use client";

import { PanelTrigger } from "./panel";
import styles from "./plus-trigger.module.css";

// The plus's dots: a line of nine each way through the middle of a 40px box, 4px apart, as a big title's are at full size
const GRID = [4, 8, 12, 16, 20, 24, 28, 32, 36];
const DOTS = GRID.flatMap((x) => GRID.filter((y) => x === 20 || y === 20).map((y) => ({ x, y })));

/**
 * The plus at the end of a dotted title's row, a button that opens the Panel it's in: my bio on the home page
 * (BioPanel), what a main section is on its page (PagePanel). `label` names it for screen readers.
 */
export function PlusTrigger({ label }: { label: string }) {
  return (
    <PanelTrigger className={styles.plus}>
      <svg viewBox="0 0 40 40" aria-hidden="true">
        {DOTS.map(({ x, y }) => (
          <circle key={`${x},${y}`} cx={x} cy={y} r={1.4} />
        ))}
      </svg>
      <span className={styles.srOnly}>{label}</span>
    </PanelTrigger>
  );
}
