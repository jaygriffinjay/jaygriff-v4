/** How a line is marked: highlighted for emphasis, or added or removed in a diff. */
export type LineMark = "highlight" | "add" | "remove";

/** The lines a range list names: "3-5,8" gives 3, 4, 5 and 8. Anything it can't read names nothing. */
export function lineRanges(spec: string): Set<number> {
  const lines = new Set<number>();
  for (const part of spec.split(",")) {
    const match = /^\s*(\d+)\s*(?:-\s*(\d+)\s*)?$/.exec(part);
    if (!match) continue;
    const from = Number(match[1]);
    const to = Number(match[2] ?? match[1]);
    for (let line = from; line <= to; line++) lines.add(line);
  }
  return lines;
}

/**
 * A file's code as it's shown, with each line's mark and the text the copy button copies.
 *
 * - `diff`: each line starts with +, - or a space, as git prints a diff. The marker comes off, + marks the line added
 *   and - removed, and copy takes the new version, without the removed lines.
 * - `highlight`: the lines to mark for emphasis, by the numbers shown ("3-5,8"). Those start at `start` and skip a
 *   diff's removed lines, which have no number of their own.
 */
export function markLines(
  content: string,
  { diff = false, highlight, start = 1 }: { diff?: boolean; highlight?: string; start?: number },
) {
  const wanted = highlight ? lineRanges(highlight) : new Set<number>();
  const shown: string[] = [];
  const copied: string[] = [];
  const marks: (LineMark | undefined)[] = [];
  let number = start;

  for (const line of content.split("\n")) {
    const marker = diff ? line[0] : undefined;
    const text = marker === "+" || marker === "-" || marker === " " ? line.slice(1) : line;
    shown.push(text);
    if (marker === "-") {
      marks.push("remove");
      continue;
    }
    copied.push(text);
    marks.push(marker === "+" ? "add" : wanted.has(number) ? "highlight" : undefined);
    number++;
  }
  return { code: shown.join("\n"), copy: copied.join("\n"), marks };
}
