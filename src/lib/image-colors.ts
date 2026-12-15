import sharp from "sharp";

const ASSET_HOST = "assets.jaygriff.com";
/** The sample is this many pixels wide: plenty to find a hue, and a small download */
const SAMPLE_WIDTH = 48;

/** A card's colours: the glass's gradient and the name's accent, and a glow of one colour for each corner of the card (top left, top right, bottom left, bottom right) */
export type GlassColors = {
  top: string;
  bottom: string;
  accent: string;
  glow: [string, string, string, string];
};

type Lch = { l: number; c: number; h: number };

/** sRGB (0-255) to OKLCH */
function toOklch(r: number, g: number, b: number): Lch {
  const lin = (v: number) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const [lr, lg, lb] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { l: L, c: Math.hypot(A, B), h: (Math.atan2(B, A) * 180) / Math.PI };
}

/** The hue and strength of a run of pixels: hues are averaged weighted by how colourful (and how mid-bright) each pixel is, so a few vivid pixels beat a field of grey or black */
function dominant(pixels: Lch[]): { h: number; c: number } {
  let x = 0;
  let y = 0;
  let weight = 0;
  let chroma = 0;
  for (const p of pixels) {
    // dark and blown-out pixels carry little colour whatever their chroma says
    const w = p.c ** 2 * Math.max(0, 1 - Math.abs(p.l - 0.6) * 1.6);
    x += w * Math.cos((p.h * Math.PI) / 180);
    y += w * Math.sin((p.h * Math.PI) / 180);
    weight += w;
    chroma += p.c * w;
  }
  if (weight < 1e-6) return { h: 260, c: 0 };
  return { h: (Math.atan2(y, x) * 180) / Math.PI, c: chroma / weight };
}

const oklch = (l: number, c: number, h: number) => `oklch(${l.toFixed(3)} ${c.toFixed(3)} ${((h + 360) % 360).toFixed(1)})`;

/** Keep the colour in the range the hand-made palettes live in, so white text reads on it, but never let it go grey */
const strength = (c: number) => Math.min(0.17, Math.max(0.09, c * 1.4));

/**
 * The glass colours of a screenshot: a dark, saturated gradient from the colour of its top half to the colour of its
 * bottom half, and a light accent from the top one's hue. Sampled on the server from a small copy of the image
 */
export async function glassColors(url: string): Promise<GlassColors | null> {
  let source = url;
  try {
    const image = new URL(url);
    if (image.hostname === ASSET_HOST) {
      source = `${image.origin}/cdn-cgi/image/width=${SAMPLE_WIDTH},format=png${image.pathname}`;
    }
    const res = await fetch(source, { cache: "force-cache" });
    if (!res.ok) return null;
    const { data, info } = await sharp(Buffer.from(await res.arrayBuffer()))
      .resize({ width: SAMPLE_WIDTH })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const pixels: Lch[] = [];
    for (let i = 0; i < data.length; i += 3) pixels.push(toOklch(data[i], data[i + 1], data[i + 2]));
    const half = Math.floor(info.height / 2) * info.width;
    const whole = dominant(pixels);
    let top = dominant(pixels.slice(0, half));
    let bottom = dominant(pixels.slice(half));
    // a half with no colour of its own borrows the whole picture's
    if (top.c < 0.02) top = whole;
    if (bottom.c < 0.02) bottom = whole;

    // the glow: the colour of each quarter of the picture, the way the blurred screenshot used to show it, dark enough for white text
    const quarter = (right: boolean, lower: boolean) => {
      const at: Lch[] = [];
      for (let y = lower ? Math.floor(info.height / 2) : 0; y < (lower ? info.height : Math.floor(info.height / 2)); y++) {
        for (let x = right ? Math.floor(info.width / 2) : 0; x < (right ? info.width : Math.floor(info.width / 2)); x++) {
          at.push(pixels[y * info.width + x]);
        }
      }
      const d = dominant(at);
      const own = d.c < 0.02 ? whole : d;
      return oklch(0.4, strength(own.c) * 0.9, own.h);
    };

    return {
      glow: [quarter(false, false), quarter(true, false), quarter(false, true), quarter(true, true)],
      top: oklch(0.45, strength(top.c), top.h),
      bottom: oklch(0.26, strength(bottom.c) * 0.75, bottom.h),
      accent: oklch(0.9, 0.09, top.h),
    };
  } catch {
    return null;
  }
}
