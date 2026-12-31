// The site's dots, as its pictures in dots (dot-canvas.tsx) and the edges that dissolve into them (carousel.tsx) draw them

/** Space from one dot to the next, in CSS pixels: the page titles' (styles/dot-heading.css) */
export const PITCH = 3;
/** A dot's radius as a share of that, as in the dotted headings (scripts/dot-font.py): just over half, so dots side by
 * side join up */
const RADIUS = 0.52;
/** The least radius that leaves no gap between four dots */
const SOLID = 0.72;

/** The order an 8 by 8 patch of dots lights up in as it gets denser (a Bayer matrix), which makes the dither's pattern */
const ORDER = Array.from({ length: 64 }, (_, i) => {
  const x = i % 8;
  const y = i >> 3;
  let order = 0;
  for (let bit = 0; bit < 3; bit++) order = order * 4 + ((((x >> bit) & 1) ^ ((y >> bit) & 1)) * 2 + ((y >> bit) & 1));
  return (order + 0.5) / 64;
});

/** Whether a dot is there where they're this dense, 0 to 1 */
export const isLit = (density: number, col: number, row: number) => density >= ORDER[(row % 8) * 8 + (col % 8)];

/** A dot's radius where they're this dense, in the unit of `step`. With `closing`, dots swell as they close up, so full
 * density is flat colour */
export const radiusAt = (density: number, step: number, closing: boolean) =>
  step * (RADIUS + (closing ? (SOLID - RADIUS) * Math.max(0, (density - 0.8) / 0.2) : 0));

/** Slow at both ends, 0 to 1 */
export const ease = (t: number) => t * t * (3 - 2 * t);

/** A mask that breaks an edge up into dots, `width` CSS pixels wide: whole at its inner side, then thinning out to nothing
 * at the outer, as the card at the end of the related ones does (DotDissolve, in dot-fade.tsx). It's one
 * piece, `height` tall, to repeat down the edge. `side` is which edge it's for */
export function dissolveMask(side: "left" | "right", width: number) {
  const ratio = window.devicePixelRatio || 1;
  const step = Math.max(1, Math.round(PITCH * ratio));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * ratio);
  canvas.height = step * 8;
  const context = canvas.getContext("2d");
  if (!context) return null;
  if (side === "left") {
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
  }
  const cols = Math.ceil(canvas.width / step);
  // a row over and under too, as the biggest dots reach into the next piece
  for (let row = -1; row <= 8; row++) {
    for (let col = 0; col < cols; col++) {
      // whole over a little more than half of it, then in dots, fewer and fewer
      const density = ease(Math.min(1, (1 - (col + 0.5) / cols) * 2.2));
      if (!isLit(density, col, row + 8)) continue;
      context.beginPath();
      context.arc((col + 0.5) * step, (row + 0.5) * step, radiusAt(density, step, true), 0, Math.PI * 2);
      context.fill();
    }
  }
  return { image: `url(${canvas.toDataURL()})`, height: canvas.height / ratio };
}
