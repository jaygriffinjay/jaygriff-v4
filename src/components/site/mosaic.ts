/**
 * How a mosaic gallery arranges its items, worked out from nothing but their shapes (width over height), in order.
 * A body only lists the pictures; this decides the rest.
 *
 * The items go into rows, each scaled to the gallery's width, so all of a row's items are one height. A row's shape is
 * the sum of its items' shapes, and the rows are chosen (every way of splitting the list is weighed, by dynamic
 * programming) so that each row's shape is close to a target: a row of one wide picture, of two side by side, of
 * three, whichever comes nearest. A row of three can also be one picture beside the other two stacked, which is how a
 * portrait sits with two landscapes; it's used when it fits the target better.
 *
 * It's arithmetic on numbers goatboat already sends, so the server and the browser agree, and nothing is measured.
 */

/**
 * One place in a row: a single item, or two stacked one over the other. Items are numbered in the gallery's order;
 * `shapes` are theirs as laid out (a very tall or wide one cropped), and `ratio` the cell's as a whole.
 */
export type Cell = { items: number[]; shapes: number[]; ratio: number };

/** A row: its cells left to right, and its shape, the sum of theirs. */
export type Row = { cells: Cell[]; ratio: number };

// What a row's shape aims for: about two and a half times as wide as it is tall, so two landscapes share a row and
// a portrait sits beside a stack of two
const TARGET = 2.6;
// How much more a row too tall for the target costs than one too short: a tall row takes over the screen
const TALL_COST = 1.5;
// The most items in one row
const MAX_PER_ROW = 4;
// A row with a stack is a feature, taller than a plain row like a lone wide picture: it aims for this much of the
// target's width (its own target, about 1.7)
const STACK_SHAPE = 0.65;
// The shapes an item counts as at most: a very tall or very wide picture is cropped to fit, and seen whole in the
// lightbox, so it can't make a row towering or thin
const NARROWEST = 0.6;
const WIDEST = 2.4;

const clamp = (ratio: number) => Math.min(Math.max(ratio, NARROWEST), WIDEST);

/** Items stacked one over the other, as wide as each other: their shape together. */
const stacked = (ratios: number[]) => 1 / ratios.reduce((sum, ratio) => sum + 1 / ratio, 0);

/** How far a row's shape is from the target, by how many times too wide or too tall it is; too tall costs more. */
const miss = (ratio: number) => Math.log(ratio / TARGET) ** 2 * (ratio < TARGET ? TALL_COST : 1);

// A stack is of two landscapes, at least this wide, beside a narrower picture: a portrait with two landscapes
const STACKS_FROM = 1.1;

/** The ways to lay out these items, numbered from `first`, as one row: side by side, and for three, with a stack. */
function rowsFor(ratios: number[], first: number): { row: Row; cost: number }[] {
  const one = (i: number): Cell => ({ items: [first + i], shapes: [ratios[i]], ratio: ratios[i] });
  const flat = ratios.map((_, i) => one(i));
  const options = [{ cells: flat, aim: 1 }];
  if (ratios.length === 3) {
    const stack = (i: number, j: number): Cell => ({
      items: [first + i, first + j],
      shapes: [ratios[i], ratios[j]],
      ratio: stacked([ratios[i], ratios[j]]),
    });
    // the lone one first or last, beside the other two stacked, when those two are landscapes wider than it
    const stacks = (lone: number, [i, j]: number[]) =>
      ratios[i] >= STACKS_FROM && ratios[j] >= STACKS_FROM && ratios[lone] < Math.min(ratios[i], ratios[j]);
    if (stacks(0, [1, 2])) options.push({ cells: [one(0), stack(1, 2)], aim: STACK_SHAPE });
    if (stacks(2, [0, 1])) options.push({ cells: [stack(0, 1), one(2)], aim: STACK_SHAPE });
  }
  return options.map(({ cells, aim }) => {
    const ratio = cells.reduce((sum, cell) => sum + cell.ratio, 0);
    return { row: { cells, ratio }, cost: miss(ratio / aim) };
  });
}

/** The rows for items of these shapes (width over height; 16:9 for one whose size isn't known), in their order. */
export function mosaic(shapes: (number | undefined)[]): Row[] {
  const ratios = shapes.map((shape) => clamp(shape ?? 16 / 9));
  const n = ratios.length;
  // best[i]: the cheapest way to lay out the first i items, and the row it ends with
  const best: { cost: number; row?: Row; start: number }[] = [{ cost: 0, start: 0 }];
  for (let end = 1; end <= n; end++) {
    best[end] = { cost: Infinity, start: 0 };
    for (let start = Math.max(0, end - MAX_PER_ROW); start < end; start++) {
      for (const { row, cost } of rowsFor(ratios.slice(start, end), start)) {
        const total = best[start].cost + cost;
        if (total < best[end].cost) best[end] = { cost: total, row, start };
      }
    }
  }
  const rows: Row[] = [];
  for (let end = n; end > 0; end = best[end].start) rows.unshift(best[end].row!);
  return rows;
}
