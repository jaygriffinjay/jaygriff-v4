import shapes from "./note-shapes.json";

// The look of a page with no picture of its own, on a card: its project's colour, and a shape that's its own (tried on
// /notes/related-cards). The shapes are small gray pictures of simulated attractors in public/shapes, each named by a
// number from its page's address

/** A project's hue, in OKLCH degrees, picked by hand: most of their pictures are blue. The templates share one */
const PROJECT_HUES: Record<string, number> = {
  "jaygriff-v4": 250,
  "jaygriff-v3": 195,
  goatboat: 295,
  phosphene: 345,
  gems: 158,
  games: 128,
  templates: 55,
  "react-app-template": 55,
  "saas-template": 55,
  "fullstack-template": 55,
  "food-math": 22,
};

/** Any project without one above */
const OTHER_HUE = 88;

export type ShapeColors = {
  /** The card's gradient, dark, and its title */
  top: string;
  bottom: string;
  accent: string;
  /** The shape's dots, and the brightest of them */
  dot: string;
  lit: string;
};

/** A project's colours, by its slug; gray for no project */
export function projectColors(project: string | null): ShapeColors {
  const hue = project ? (PROJECT_HUES[project] ?? OTHER_HUE) : 260;
  const strength = project ? 1 : 0.15;
  const oklch = (l: number, c: number, turn: number) => `oklch(${l} ${(c * strength).toFixed(3)} ${(hue + turn) % 360})`;
  return {
    top: oklch(0.42, 0.105, 0),
    bottom: oklch(0.25, 0.075, 22),
    accent: oklch(0.9, 0.08, 0),
    // as bright as the site's blue, which the dotted headings are in
    dot: oklch(0.715, 0.14, 5),
    lit: oklch(0.95, 0.045, 18),
  };
}

const known = new Set(shapes);

/** The file of a page's shape, from its address, always the same one. A page newer than the shapes shares another's */
export function shapeOf(path: string) {
  let hash = 2166136261;
  for (const letter of path) hash = Math.imul(hash ^ letter.charCodeAt(0), 16777619);
  const seed = hash >>> 0;
  const own = seed.toString(16).padStart(8, "0");
  return `/shapes/${known.has(own) ? own : shapes[seed % shapes.length]}.webp`;
}
