"use client";

import { useState } from "react";
import { Muted, Text } from "@/components/typography";
import styles from "./designs.module.css";

/** Each ×, a dot to a character as in dot-icon.tsx, thinnest first */
const DESIGNS: { name: string; note: string; rows: string[] }[] = [
  {
    name: "Before",
    note: "One dot thick, while the chevron it replaces is three across.",
    rows: [
      "#.......#",
      ".#.....#.",
      "..#...#..",
      "...#.#...",
      "....#....",
      "...#.#...",
      "..#...#..",
      ".#.....#.",
      "#.......#",
    ],
  },
  {
    name: "Medium",
    note: "Two dots across, the stroke of the small chevrons beside the menu's sections. The same size as before.",
    rows: [
      "##.....##",
      ".##...##.",
      "..##.##..",
      "...###...",
      "...###...",
      "...###...",
      "..##.##..",
      ".##...##.",
      "##.....##",
    ],
  },
  {
    name: "Bold",
    note: "Three dots across: the menu chevron's own stroke and height, so it's a little wider than before.",
    rows: [
      "###.....###",
      ".###...###.",
      "..###.###..",
      "...#####...",
      "....###....",
      "...#####...",
      "..###.###..",
      ".###...###.",
      "###.....###",
    ],
  },
  {
    name: "Bold, smaller",
    note: "The same stroke on a shorter ×, so it weighs about as much as the chevron.",
    rows: [
      "###...###",
      ".###.###.",
      "..#####..",
      "...###...",
      "..#####..",
      ".###.###.",
      "###...###",
    ],
  },
  {
    name: "Pointed (chosen)",
    note: "As thick, but with the ends cut square to the strokes, so each comes to a blunt point.",
    rows: [
      ".#.....#.",
      "###...###",
      ".###.###.",
      "..#####..",
      "...###...",
      "..#####..",
      ".###.###.",
      "###...###",
      ".#.....#.",
    ],
  },
];

/** The menu's chevron (dot-icon.tsx chevronBold), which every × takes the place of */
const CHEVRON = [
  "###....",
  ".###...",
  "..###..",
  "...###.",
  "....###",
  "...###.",
  "..###..",
  ".###...",
  "###....",
];

/** A picture in dots, drawn as DotIcon does */
function Dots({ rows, className }: { rows: string[]; className?: string }) {
  const cols = rows[0].length;
  return (
    <svg
      viewBox={`0 0 ${cols} ${rows.length}`}
      aria-hidden="true"
      className={className}
      style={{ "--cols": cols, "--rows": rows.length } as React.CSSProperties}
    >
      {rows.flatMap((row, y) =>
        [...row].map((dot, x) => dot === "#" && <circle key={`${x},${y}`} cx={x + 0.5} cy={y + 0.5} r={0.42} />),
      )}
    </svg>
  );
}

/** One × in the menu's top bar, its button switching between it and the chevron, then close up beside the chevron */
function Design({ name, note, rows }: (typeof DESIGNS)[number]) {
  const [open, setOpen] = useState(true);
  const icon = open ? rows : CHEVRON;
  return (
    <section className={styles.design} aria-label={name}>
      <Text className={styles.label}>{name}</Text>
      <Muted>{note}</Muted>
      <div className={styles.bar}>
        <Text className={styles.name}>Jay Griffin</Text>
        <button
          type="button"
          className={styles.button}
          style={{ "--cols": icon[0].length } as React.CSSProperties}
          aria-label={open ? `Show the chevron (${name})` : `Show the × (${name})`}
          onClick={() => setOpen(!open)}
        >
          <Dots rows={icon} className={styles.icon} />
        </button>
      </div>
      <div className={styles.closeUp}>
        <Dots rows={CHEVRON} className={styles.big} />
        <Dots rows={rows} className={styles.big} />
      </div>
    </section>
  );
}

export function Designs() {
  return (
    <div className={styles.designs}>
      {DESIGNS.map((design) => (
        <Design key={design.name} {...design} />
      ))}
    </div>
  );
}
