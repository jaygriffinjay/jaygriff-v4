// Where a note's colour comes from: its project, or one of two patterns that weren't picked. Each gives a hue (in OKLCH
// degrees); everything else about the colour is the same for every note, so any two cards sit together

import type { Ramp } from "./effects";

type Named = Record<string, { name: string; hue: number; gray?: boolean }>;

/** The project it's in, picked by hand: most of their pictures are blue */
export const PROJECT_HUES: Named = {
  "jaygriff-v4": { name: "jaygriff-v4", hue: 250 },
  "jaygriff-v3": { name: "jaygriff-v3", hue: 195 },
  goatboat: { name: "GoatBoat", hue: 295 },
  phosphene: { name: "Phosphene", hue: 345 },
  gems: { name: "Gems", hue: 158 },
  games: { name: "Games", hue: 128 },
  templates: { name: "Templates", hue: 55 },
  "food-math": { name: "Food Math", hue: 22 },
  other: { name: "Any other", hue: 88 },
  unfiled: { name: "No project", hue: 260, gray: true },
};

/** What kind of note it is, by its section, which most projects share */
export const KIND_HUES: Named = {
  roadmap: { name: "Roadmap", hue: 250 },
  decisions: { name: "Decisions", hue: 300 },
  ideas: { name: "Ideas", hue: 80 },
  docs: { name: "Docs", hue: 190 },
  problems: { name: "Problems", hue: 22 },
  issues: { name: "Issues", hue: 48 },
  tests: { name: "Tests", hue: 150 },
  other: { name: "Anything else", hue: 345 },
};

export type Pattern = "project" | "kind" | "own";

type Note = { path: string; section: string | null; project: string | null };

/** A number from a note's address, always the same one. Its picture's shape comes from it too */
export function seedOf(path: string) {
  let hash = 2166136261;
  for (const letter of path) hash = Math.imul(hash ^ letter.charCodeAt(0), 16777619);
  return hash >>> 0;
}

/** A note's hue in a pattern, and whether it's gray instead */
export function hueOf({ path, section, project }: Note, pattern: Pattern): { hue: number; gray?: boolean } {
  if (pattern === "own") return { hue: seedOf(path) % 360 };
  if (pattern === "kind") return KIND_HUES[section ?? "other"] ?? KIND_HUES.other;
  return PROJECT_HUES[project ?? "unfiled"] ?? PROJECT_HUES.other;
}

/** An OKLCH colour as red, green and blue, 0 to 255, cut off where a screen can't show it */
function rgb(lightness: number, chroma: number, hue: number): [number, number, number] {
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const b = chroma * Math.sin((hue * Math.PI) / 180);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const screen = (v: number) => {
    const curved = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
    return Math.round(255 * Math.min(1, Math.max(0, curved)));
  };
  return [
    screen(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    screen(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    screen(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

/** A card's colours from its hue: a dark gradient, turning a little on the way down, a light accent, and the four its
 * picture is drawn in, dark to light */
export function colorsOf({ hue, gray }: { hue: number; gray?: boolean }) {
  const strength = gray ? 0.15 : 1;
  const ramp: Ramp = [
    rgb(0.48, 0.14 * strength, hue - 12),
    rgb(0.64, 0.16 * strength, hue),
    rgb(0.79, 0.12 * strength, hue + 10),
    rgb(0.95, 0.045 * strength, hue + 18),
  ];
  return {
    top: `oklch(0.42 ${0.105 * strength} ${hue})`,
    bottom: `oklch(0.25 ${0.075 * strength} ${(hue + 22) % 360})`,
    accent: `oklch(0.9 ${0.08 * strength} ${hue})`,
    ramp,
  };
}

const notes = (...slugs: string[]) => slugs.map((slug) => `/notes/${slug}`);

// Real notes. Two rows as they showed up in related pages
export const RELATED = [
  notes("styling-migration", "games-site", "layout-groups", "gsc-v3-markdown-tsx-mdx-boundary"),
  notes("making-my-own-ai-app-builder", "tailwind-rant-blog", "why-no-tailwind", "sidebar-logo-squish-investigation"),
];

// One from each of eight projects
export const EACH_PROJECT = [
  notes("generated-note-pictures-plan", "complete-proposals", "phosphene-video-mode", "game-sdk"),
  notes("games-site", "how-i-structure-web-projects", "food-math-overview", "python-javascript-node"),
];

// The two drawn in every effect: a solid shape, and one of thin lines
export const SOLID = "/notes/styling-migration";
export const THIN = "/notes/gsc-v3-markdown-tsx-mdx-boundary";
