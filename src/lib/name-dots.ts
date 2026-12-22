import type { DotGrid } from "@/components/site/particle-title";

/** Jersey 10's grid: 75 of its 1400 units to a pixel, capitals ten pixels tall. Each pixel is two dots across */
const JERSEY_10 = { perEm: 1400 / 75, cap: 10, dots: 2 };

/**
 * My name in dots on the dot matrix sheets (the bio card and the contact page), and the titles of the main sections'
 * cards, in the blocky letters of Jersey 10, chosen on /notes/pixel-font-designs. A heading's module sets the font
 * itself (--font-jersey-10, weight 400). The dots are spaced so every one shows, as on a display; closer where the name
 * wouldn't fit.
 */
export const NAME_DOTS: DotGrid = { gap: 3, dot: 0.42, alpha: 1, pixel: JERSEY_10 };

/**
 * The main sections' titles (page-header.tsx), in the same letters, bigger: the spacing goes by the title's size, so
 * the dots grow with it. Room is always kept for a letter like j or y below the line, two pixels, so the rule under the
 * title is at the same height on every page.
 */
export const TITLE_DOTS: DotGrid = { dot: 0.42, alpha: 1, pixel: { ...JERSEY_10, below: 2 } };

/**
 * A heading inside a page, in the same letters, smaller: one dot to each of the font's pixels rather than two, so its
 * capitals are 30px tall and the dots still show.
 */
export const HEADING_DOTS: DotGrid = { gap: 3, dot: 0.42, alpha: 1, pixel: { ...JERSEY_10, dots: 1 } };
