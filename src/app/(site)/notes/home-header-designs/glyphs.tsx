// Marks drawn in dots, like the dotted name they sit beside, in the current colour. The small ones are dots on a 3px
// grid across a 24px box; the big chevrons are dots 4px apart, as the name's are at full size, across a bigger box

type Point = [number, number];

/** A straight run of dots from one point to another, `step` apart along each axis it moves on */
function run([x0, y0]: Point, [x1, y1]: Point, step = 3): Point[] {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / step;
  return Array.from({ length: steps + 1 }, (_, i): Point => [x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps]);
}

/** Points with the repeats taken out, where two runs meet */
function unique(points: Point[]): Point[] {
  const seen = new Set<string>();
  return points.filter(([x, y]) => {
    const key = `${x},${y}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** A chevron pointing right, `size` tall, its dots `step` apart, `thick` dots deep (each layer a step further left) */
function chevron(size: number, step: number, thick = 1): Point[] {
  const half = size / 2 - step;
  const tip = size / 2 + half / 2 + (thick - 1) * (step / 2);
  const layers = Array.from({ length: thick }, (_, i) => {
    const x = tip - i * step;
    return [...run([x - half, step], [x, step + half], step), ...run([x, step + half], [x - half, step + 2 * half], step)];
  });
  return unique(layers.flat());
}

/** A plus, `size` across, its dots `step` apart on one grid, each arm `thick` dots wide */
function plus(size: number, step: number, thick = 1): Point[] {
  const c = size / 2;
  // an even number of dots across an arm straddles the middle, so the grid is shifted half a step
  const offset = thick % 2 ? 0 : step / 2;
  const across: number[] = [];
  for (let p = c + offset - Math.floor(c / step) * step; p <= size - step / 2; p += step) {
    if (p >= step / 2) across.push(p);
  }
  const inArm = (v: number) => Math.abs(v - c) < (thick * step) / 2;
  return across.flatMap((x) => across.filter((y) => inArm(x) || inArm(y)).map((y): Point => [x, y]));
}

/** A mark: its dots, the box they sit in and their radius */
type Glyph = { box: number; r: number; points: Point[] };

/** Every mark, by name */
export const GLYPHS = {
  plus: { box: 24, r: 1.2, points: unique([...run([3, 12], [21, 12]), ...run([12, 3], [12, 21])]) },
  arrow: {
    box: 24,
    r: 1.2,
    points: unique([...run([3, 12], [21, 12]), ...run([12, 3], [21, 12]), ...run([12, 21], [21, 12])]),
  },
  arrowUpRight: {
    box: 24,
    r: 1.2,
    points: unique([...run([3, 21], [21, 3]), ...run([9, 3], [21, 3]), ...run([21, 3], [21, 15])]),
  },
  chevronRight: { box: 24, r: 1.2, points: unique([...run([9, 3], [18, 12]), ...run([18, 12], [9, 21])]) },
  chevronDown: { box: 24, r: 1.2, points: unique([...run([3, 9], [12, 18]), ...run([12, 18], [21, 9])]) },
  ellipsis: {
    box: 24,
    r: 2,
    points: [
      [5, 12],
      [12, 12],
      [19, 12],
    ],
  },
  // the bigger chevrons, with the name's spacing: dots 4px apart and as big as its, at the name's full size; a line,
  // or two dots thick
  chevron32: { box: 32, r: 1.4, points: chevron(32, 4) },
  chevron32Bold: { box: 32, r: 1.4, points: chevron(32, 4, 2) },
  chevron40: { box: 40, r: 1.4, points: chevron(40, 4) },
  chevron40Bold: { box: 40, r: 1.4, points: chevron(40, 4, 2) },
  chevron48: { box: 48, r: 1.4, points: chevron(48, 4) },
  chevron48Bold: { box: 48, r: 1.4, points: chevron(48, 4, 2) },
  // the bigger pluses, the same way
  plus32: { box: 32, r: 1.4, points: plus(32, 4) },
  plus32Bold: { box: 32, r: 1.4, points: plus(32, 4, 2) },
  plus40: { box: 40, r: 1.4, points: plus(40, 4) },
  plus40Bold: { box: 40, r: 1.4, points: plus(40, 4, 2) },
  plus48: { box: 48, r: 1.4, points: plus(48, 4) },
  plus48Bold: { box: 48, r: 1.4, points: plus(48, 4, 2) },
  plus40Heavy: { box: 40, r: 1.4, points: plus(40, 4, 3) },
  plus48Heavy: { box: 48, r: 1.4, points: plus(48, 4, 3) },
} satisfies Record<string, Glyph>;

export type GlyphName = keyof typeof GLYPHS;

/** One mark in dots: still, only a picture */
export function DottedGlyph({ name, className }: { name: GlyphName; className?: string }) {
  const { box, r, points } = GLYPHS[name] as Glyph;
  return (
    <svg viewBox={`0 0 ${box} ${box}`} aria-hidden="true" className={className}>
      {points.map(([x, y]) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r={r} />
      ))}
    </svg>
  );
}
