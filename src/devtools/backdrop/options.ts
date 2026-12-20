/**
 * The backdrops to try behind the (site) pages, for the backdrop tool and the Backdrop designs test page. Each one's
 * look is in backdrop.module.css, by its id; "current" is the site's own (--backdrop in globals.css), the grain.
 */
export const BACKDROPS = [
  { id: "current", name: "Grain (now)", note: "The flat navy with a noise texture: a material, like film or paper, rather than light. Chosen: good looking, and it leaves the sheet flat. Now at the stronger strength below." },
  { id: "grain-phones", name: "Grain, phones too", note: "The grain below the wide breakpoint as well, where the page sits straight on the backdrop with no sheet: the header bar and sticky keys stay flat on it." },
  { id: "corners", name: "Corner glows (before)", note: "Violet from the top left and the bottom right: just where a screen's backlight bleeds, which is how it came to read." },
  { id: "flat", name: "Flat", note: "Just the deep navy; the sheet's own edge and fades give the depth. The one to judge the rest against." },
  { id: "top", name: "Light from above", note: "One wide, soft violet glow from above the top centre, fading down: lighting on the page, not a leak from the screen." },
  { id: "top-blue", name: "Light from above, bluer", note: "The same, in a hue between the site's blue and the violet." },
  { id: "top-grain", name: "Light from above, with grain", note: "The violet light from above with a fine grain over everything." },
  { id: "grain-soft", name: "Grain, softer", note: "The first grain at about half its strength: there if you look for it." },
  { id: "grain-strong", name: "Grain, stronger", note: "The first grain at about half again its strength: plainly a texture. Chosen over it, and now the site's (the same as Grain (now))." },
  { id: "grain-coarse", name: "Grain, coarser", note: "Bigger flecks, like faster film." },
  { id: "grain-sheet", name: "Grain, on the sheet too", note: "The grain over the page's sheet as well as the backdrop, so the whole window is one material." },
  { id: "sheet-calm", name: "Sheet: stronger out, softer in", note: "A stronger grain on the backdrop and a softer one on the sheet, so the page reads calmer than what's round it and the text sits on the quietest part." },
  { id: "sheet-paper", name: "Sheet: paper on a dark table", note: "A soft grain on the backdrop and the usual one on the sheet: the page is the textured thing, like paper on a smooth dark surface." },
  { id: "sheet-two", name: "Sheet: coarse out, fine in", note: "Coarse flecks on the backdrop, a fine grain on the sheet: two materials, a rough surround and a fine page." },
  { id: "sheet-violet", name: "Sheet: violet grain out, plain in", note: "The backdrop's grain is faintly violet, keeping a trace of the old colour; the sheet's is plain." },
  { id: "sheet-light", name: "Sheet: light from above, soft grain in", note: "The violet light from above with grain on the backdrop, and a soft grain on the sheet." },
  { id: "sheet-dusk", name: "Sheet: dusk out, soft grain in", note: "Grain over dusk on the backdrop, and a soft grain on the sheet." },
  { id: "sheet-halo", name: "Sheet: halo out, soft grain in", note: "Grain over the halo on the backdrop, and a soft grain on the sheet: the glow behind the page shows round its edges." },
  { id: "grain-wash", name: "Grain over the vertical wash", note: "The grain, over a navy a step lighter at the top and deeper at the bottom." },
  { id: "grain-dusk", name: "Grain over dusk", note: "The grain, over a violet navy at the top shifting into a near-black blue at the bottom." },
  { id: "grain-halo", name: "Grain over the halo", note: "The grain, over a faint violet glow behind the sheet." },
  { id: "wash", name: "Vertical wash", note: "Slightly lighter at the top, deeper at the bottom: no glow anywhere, just atmosphere." },
  { id: "dusk", name: "Dusk", note: "The colour shifts instead of brightening: a violet navy at the top into a near-black blue at the bottom." },
  { id: "offscreen", name: "Off-screen source", note: "A light far above and left of the window, so only its soft edge falls across the page, away from the corner." },
  { id: "aurora", name: "Aurora", note: "Two faint hues along the top, violet and blue, from sources above the window, blending in the middle." },
  { id: "halo", name: "Halo", note: "A faint violet glow behind the sheet itself, as if the page were lit from behind." },
] as const;

export type BackdropId = (typeof BACKDROPS)[number]["id"];
