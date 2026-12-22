import { cn } from "@/lib/utils";
import styles from "./dot-icon.module.css";

/**
 * Icons drawn in dots on a small grid, a dot matrix display's way, to go with the dotted titles and portrait. Each is
 * a picture in text, one character a dot: # is lit, anything else is off. To add one, draw it here.
 */
const ICONS = {
  close: [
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
  chevron: [
    "##...",
    ".##..",
    "..##.",
    "...##",
    "..##.",
    ".##..",
    "##...",
  ],
  chevronBold: [
    "###....",
    ".###...",
    "..###..",
    "...###.",
    "....###",
    "...###.",
    "..###..",
    ".###...",
    "###....",
  ],
  expand: [
    "...#...",
    "..###..",
    ".##.##.",
    "##...##",
    ".......",
    "##...##",
    ".##.##.",
    "..###..",
    "...#...",
  ],
  collapse: [
    "##...##",
    ".##.##.",
    "..###..",
    "...#...",
    ".......",
    "...#...",
    "..###..",
    ".##.##.",
    "##...##",
  ],
  arrowUpRight: [
    "..#####",
    ".....##",
    "....#.#",
    "...#..#",
    "..#...#",
    ".#.....",
    "#......",
  ],
  globe: [
    "....#####....",
    "..##.#.#.##..",
    ".#..#...#..#.",
    ".#..#...#..#.",
    "#############",
    "#...#...#...#",
    "#...#...#...#",
    "#...#...#...#",
    "#############",
    ".#..#...#..#.",
    ".#..#...#..#.",
    "..##.#.#.##..",
    "....#####....",
  ],
  mail: [
    "#############",
    "##.........##",
    "#.#.......#.#",
    "#..#.....#..#",
    "#...#...#...#",
    "#....#.#....#",
    "#.....#.....#",
    "#...........#",
    "#...........#",
    "#############",
  ],
  github: [
    "..##.....##..",
    "..#.#####.#..",
    "..#.......#..",
    ".#.........#.",
    ".#.........#.",
    ".#.........#.",
    "..#.......#..",
    "...###.###...",
    "#...#...#....",
    ".#..#...#....",
    "..###...#....",
    "....#...#....",
    "....#...#....",
  ],
  linkedin: [
    "###..........",
    "###..........",
    ".............",
    "###.###.###..",
    "###.#########",
    "###.####..###",
    "###.###...###",
    "###.###...###",
    "###.###...###",
    "###.###...###",
  ],
  resume: [
    "#######....",
    "#.....##...",
    "#.....#.#..",
    "#.....#..#.",
    "#.....#####",
    "#.........#",
    "#.#######.#",
    "#.........#",
    "#.#######.#",
    "#.........#",
    "#.#####...#",
    "#.........#",
    "###########",
  ],
} satisfies Record<string, string[]>;

export type DotIconName = keyof typeof ICONS;

/**
 * One icon in dots, in the text's colour. Its size comes from its grid: every dot is --dot-pitch apart (2px unless a
 * class sets it), so icons side by side share one grid. Keep the pitch to whole pixels, or the dots blur unevenly.
 * Decoration: whatever it sits in says what it means.
 */
export function DotIcon({ name, className }: { name: DotIconName; className?: string }) {
  const rows: string[] = ICONS[name];
  const cols = rows[0].length;
  return (
    <svg
      viewBox={`0 0 ${cols} ${rows.length}`}
      aria-hidden="true"
      className={cn(styles.icon, className)}
      style={{ "--cols": cols, "--rows": rows.length } as React.CSSProperties}
    >
      {rows.flatMap((row, y) =>
        [...row].map((dot, x) => dot === "#" && <circle key={`${x},${y}`} cx={x + 0.5} cy={y + 0.5} r={0.42} />),
      )}
    </svg>
  );
}
