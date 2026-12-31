// Draws a note's picture on a canvas in its project's colours, through one of the effects. The pictures have no colour of
// their own: red is how bright a point is, and green, over red, is how far along the colours it sits

export const EFFECTS = [
  { id: "dotDither", name: "Dot dither", about: "The heading's dots, each on or off, in one color. Thinner where it's darker." },
  { id: "dotDitherLit", name: "Dot dither, lit", about: "The same, with a light shade for the brightest parts." },
  { id: "stencil", name: "Dot stencil", about: "The heading's dots in solid shapes with clean gaps, and no checkering." },
  { id: "smooth", name: "Smooth", about: "As Phosphene draws it." },
  { id: "dots", name: "Dots", about: "The smooth picture through a grid of round holes." },
  { id: "pixels", name: "Pixels", about: "Each square is one flat color, the average of what was under it." },
  { id: "shades", name: "Few shades", about: "The same squares, kept to four shades, like an old game." },
  { id: "dither", name: "Dither", about: "Only two shades, mixed in a checkered pattern to fake the rest." },
  { id: "halftone", name: "Halftone", about: "One color. A brighter spot gets a bigger dot, like newsprint." },
  { id: "lights", name: "Lights", about: "True pixels, but round: each dot is one flat color." },
  { id: "letters", name: "Letters", about: "Drawn in code characters, denser where it's brighter." },
] as const;

export type Effect = (typeof EFFECTS)[number]["id"];

/** Four colours, dark to light, each as red, green and blue */
export type Ramp = [number, number, number][];

export type Shape = { width: number; height: number; data: Uint8ClampedArray };

/** A square of the picture: how bright it is, and how far along the colours, both 0 to 1 */
type Cell = { light: number; along: number };

const css = ([r, g, b]: number[], alpha = 1) => `rgb(${r} ${g} ${b} / ${alpha})`;

/** The colour some way along the ramp, 0 to 1 */
function mix(ramp: Ramp, along: number) {
  const at = Math.min(0.999, Math.max(0, along)) * (ramp.length - 1);
  const from = Math.floor(at);
  return ramp[from].map((v, i) => Math.round(v + (ramp[from + 1][i] - v) * (at - from)));
}

/** The picture averaged into squares, evened out so a thin drawing comes out as bright as a solid one */
function cellsOf({ width, height, data }: Shape, cols: number, rows: number, across: number, down: number): Cell[] {
  const cells: Cell[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const left = Math.floor((col / across) * width);
      const right = Math.min(width, Math.max(left + 1, Math.floor(((col + 1) / across) * width)));
      const top = Math.floor((row / down) * height);
      const bottom = Math.min(height, Math.max(top + 1, Math.floor(((row + 1) / down) * height)));
      let red = 0;
      let green = 0;
      let count = 0;
      for (let y = top; y < bottom; y++) {
        for (let x = left; x < right; x++) {
          red += data[(y * width + x) * 4];
          green += data[(y * width + x) * 4 + 1];
          count++;
        }
      }
      cells.push({ light: count ? red / count / 255 : 0, along: red ? green / red : 0 });
    }
  }
  const lit = cells.flatMap(({ light }) => (light > 0.05 ? [light] : [])).sort((a, b) => a - b);
  const bright = lit[Math.floor(lit.length * 0.95)] ?? 1;
  return cells.map(({ light, along }) => ({ light: Math.min(1, light / Math.max(bright, 0.3)), along }));
}

/** How much is left of the picture at a height, 0 to 1: it fades into the card over its last two fifths */
const fadeAt = (y: number) => Math.min(1, Math.max(0, (1 - y) / 0.4));

/** The picture in full, clear where it's dark, and `gain` times as bright */
function smooth({ width, height, data }: Shape, ramp: Ramp, gain: number) {
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext("2d")!;
  const image = context.createImageData(width, height);
  for (let i = 0; i < data.length; i += 4) {
    const light = data[i] / 255;
    if (!light) continue;
    // the brightest parts burn toward white, as in Phosphene
    const core = light ** 4 * 64;
    mix(ramp, data[i + 1] / data[i]).forEach((v, c) => (image.data[i + c] = v + core));
    image.data[i + 3] = data[i] * gain;
  }
  context.putImageData(image, 0, 0);
  return canvas;
}

// The order a 4 by 4 patch of squares lights up in as it gets brighter (a Bayer matrix), which makes dither's pattern
const ORDER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);

const LETTERS = " .:-=+*#%@";

// A heading dot's radius, as a share of the space between dots (scripts/dot-font.py): just over half, so dots side by side
// join into a solid stroke
const HEADING_DOT = 0.52;

/** Whether each square is on in a stencil: as bright as what's around it, so the picture's darker lines become gaps */
function stencilOf(cells: Cell[], cols: number, rows: number) {
  return cells.map(({ light }, i) => {
    if (light < 0.18) return false;
    const col = i % cols;
    const row = Math.floor(i / cols);
    let total = 0;
    let count = 0;
    for (let y = Math.max(0, row - 3); y <= Math.min(rows - 1, row + 3); y++) {
      for (let x = Math.max(0, col - 3); x <= Math.min(cols - 1, col + 3); x++) {
        total += cells[y * cols + x].light;
        count++;
      }
    }
    return light > (total / count) * 0.95;
  });
}

/** Draws a picture to fill its canvas, which is `width` by `height` CSS pixels, in squares of `size` */
export function draw(
  canvas: HTMLCanvasElement,
  shape: Shape,
  { effect, ramp, size, width, height }: { effect: Effect; ramp: Ramp; size: number; width: number; height: number },
) {
  const ratio = window.devicePixelRatio || 1;
  const context = canvas.getContext("2d")!;
  const w = (canvas.width = Math.round(width * ratio));
  const h = (canvas.height = Math.round(height * ratio));

  if (effect === "smooth" || effect === "dots") {
    context.imageSmoothingQuality = "high";
    // brighter in dots, as the gaps between them darken it
    context.drawImage(smooth(shape, ramp, effect === "dots" ? 1.5 : 1), 0, 0, w, h);
    context.globalCompositeOperation = "destination-in";
    if (effect === "dots") {
      const step = Math.max(2, Math.round(size * ratio));
      const hole = new OffscreenCanvas(step, step);
      const cut = hole.getContext("2d")!;
      cut.arc(step / 2, step / 2, step * 0.42, 0, Math.PI * 2);
      cut.fill();
      context.fillStyle = context.createPattern(hole, "repeat")!;
      context.fillRect(0, 0, w, h);
    }
    const fade = context.createLinearGradient(0, 0, 0, h);
    fade.addColorStop(0.6, "#000");
    fade.addColorStop(1, "transparent");
    context.fillStyle = fade;
    context.fillRect(0, 0, w, h);
    return;
  }

  // whole device pixels, so every square is the same size and its edges are sharp. A letter needs twice the room
  const step = Math.max(1, Math.round(size * ratio * (effect === "letters" ? 2 : 1)));
  const cols = Math.ceil(w / step);
  const rows = Math.ceil(h / step);
  const cells = cellsOf(shape, cols, rows, w / step, h / step);
  if (effect === "letters") {
    context.font = `600 ${step * 1.25}px ${getComputedStyle(canvas).fontFamily}`;
    context.textAlign = "center";
    context.textBaseline = "middle";
  }

  const stencil = effect === "stencil" ? stencilOf(cells, cols, rows) : [];
  // the three in the heading's dots, which are all one size and solid. The colour is as bright as the heading's blue
  if (effect === "stencil" || effect === "dotDither" || effect === "dotDitherLit") {
    const color = css(mix(ramp, 0.5));
    const lit = css(ramp[3]);
    cells.forEach(({ light }, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const order = ORDER[(row % 4) * 4 + (col % 4)];
      const fade = fadeAt((row + 0.5) / rows);
      // more solid and more empty than the picture is, with less checkering between
      const strong = Math.min(1, Math.max(0, (light - 0.1) / 0.6)) * fade;
      if (effect === "stencil" ? !stencil[i] || fade < order : strong < order) return;
      context.fillStyle = effect === "dotDitherLit" && ((light - 0.55) / 0.4) * fade > order ? lit : color;
      context.beginPath();
      context.arc((col + 0.5) * step, (row + 0.5) * step, step * HEADING_DOT, 0, Math.PI * 2);
      context.fill();
    });
    return;
  }

  cells.forEach(({ light, along }, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = col * step;
    const y = row * step;
    const shown = light * fadeAt((row + 0.5) / rows);
    if (shown < 0.03) return;

    if (effect === "pixels") {
      context.fillStyle = css(mix(ramp, along), shown);
      context.fillRect(x, y, step, step);
    } else if (effect === "shades") {
      const shade = Math.round(shown * ramp.length);
      if (!shade) return;
      context.fillStyle = css(ramp[shade - 1]);
      context.fillRect(x, y, step, step);
    } else if (effect === "dither") {
      const shade = Math.floor(shown * 2 + ORDER[(row % 4) * 4 + (col % 4)]);
      if (!shade) return;
      context.fillStyle = css(ramp[shade === 1 ? 1 : 3]);
      context.fillRect(x, y, step, step);
    } else if (effect === "letters") {
      context.fillStyle = css(mix(ramp, 0.35 + shown * 0.65));
      context.fillText(LETTERS[Math.min(LETTERS.length - 1, Math.floor(shown * LETTERS.length))], x + step / 2, y + step / 2);
    } else {
      const halftone = effect === "halftone";
      context.fillStyle = halftone ? css(ramp[2]) : css(mix(ramp, along), Math.min(1, shown * 1.15));
      context.beginPath();
      context.arc(x + step / 2, y + step / 2, step * (halftone ? 0.54 * Math.sqrt(shown) : 0.42), 0, Math.PI * 2);
      context.fill();
    }
  });
}
