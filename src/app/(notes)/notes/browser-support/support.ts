/** What this site needs from a browser, worked out from its code in December 2026. Versions from MDN and caniuse */

export type BrowserId = "chrome" | "safari" | "firefox";

export type Browser = {
  id: BrowserId;
  name: string;
  /** Logos shown on its tile, from /tool-logos */
  logos: { src: string; alt: string }[];
  /** The first version the site works fully in */
  from: string;
  released: string;
  /** Who else counts as this browser */
  also: string;
};

export const BROWSERS: Browser[] = [
  {
    id: "chrome",
    name: "Chrome and Edge",
    logos: [
      { src: "/tool-logos/chrome.svg", alt: "Chrome" },
      { src: "/tool-logos/edge.svg", alt: "Edge" },
    ],
    from: "111",
    released: "March 2023",
    also: "And Opera, Samsung Internet and every other Chromium browser",
  },
  {
    id: "safari",
    name: "Safari",
    logos: [{ src: "/tool-logos/safari.svg", alt: "Safari" }],
    from: "16.4",
    released: "March 2023",
    also: "And every browser on iPhone and iPad, which all use Safari's engine",
  },
  {
    id: "firefox",
    name: "Firefox",
    logos: [{ src: "/tool-logos/firefox.svg", alt: "Firefox" }],
    from: "128",
    released: "July 2024",
    also: "Including the long-term Firefox ESR 128",
  },
];

/** The minimum for each browser, by id */
export const FLOOR: Record<BrowserId, string> = { chrome: "111", safari: "16.4", firefox: "128" };

/** Whether version a is later than version b, comparing "16.4" and "16.10" as numbers part by part */
export function isAfter(a: string, b: string) {
  const [x, y] = [a.split(".").map(Number), b.split(".").map(Number)];
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
  }
  return false;
}

export type Verdict = "yes" | "mostly" | "no";

export type Device = { name: string; kind: "phone" | "computer"; verdict: Verdict; why: string };

export const DEVICES: Device[] = [
  { name: "iPhone XS, XR and newer", kind: "phone", verdict: "yes", why: "They run current iOS" },
  { name: "iPhone 8, 8 Plus and X", kind: "phone", verdict: "yes", why: "Their last update, iOS 16.7, is past 16.4" },
  { name: "iPhone 6s, 7 and first SE", kind: "phone", verdict: "no", why: "Their last update is iOS 15.8" },
  { name: "Android with Chrome kept up to date", kind: "phone", verdict: "yes", why: "Chrome updates itself" },
  {
    name: "Android too old for new Chrome",
    kind: "phone",
    verdict: "mostly",
    why: "Chrome's last version for them is still well past 111",
  },
  { name: "Windows 10 and 11", kind: "computer", verdict: "yes", why: "Any current browser" },
  { name: "Windows 7 and 8.1", kind: "computer", verdict: "no", why: "Chrome and Edge stopped at 109, Firefox at 115" },
  { name: "Macs on current macOS", kind: "computer", verdict: "yes", why: "Any current browser" },
  {
    name: "Macs on macOS 10.15 or older",
    kind: "computer",
    verdict: "mostly",
    why: "Safari stopped at 15.6; a recent Chrome or Firefox works",
  },
];

export type Feature = { name: string; purpose: string; versions: Record<BrowserId, string>; without?: string };

/** CSS the site depends on, and the first version of each browser with it */
export const FEATURES: Feature[] = [
  { name: "oklch() colours", purpose: "The whole colour palette", versions: { chrome: "111", safari: "15.4", firefox: "113" } },
  { name: "color-mix()", purpose: "Tints and see-through colours", versions: { chrome: "111", safari: "16.2", firefox: "113" } },
  { name: "@property", purpose: "Tailwind's shadows, rings, gradients and transforms", versions: { chrome: "85", safari: "16.4", firefox: "128" } },
  { name: ":has()", purpose: "Styling something by what it holds", versions: { chrome: "105", safari: "15.4", firefox: "121" } },
  { name: "Container queries", purpose: "Layouts that fit their box, not the window", versions: { chrome: "105", safari: "16", firefox: "110" } },
  { name: "dvh units", purpose: "Panels sized to a phone's visible screen", versions: { chrome: "108", safari: "15.4", firefox: "101" } },
  { name: "Cascade layers", purpose: "A page's own styles winning over shared ones", versions: { chrome: "99", safari: "15.4", firefox: "97" } },
  {
    name: "Subgrid",
    purpose: "Dates and titles lined up in a project's latest notes",
    versions: { chrome: "117", safari: "16", firefox: "71" },
    without: "that list's columns don't line up",
  },
];

/** Polish that a browser without it simply skips */
export const EXTRAS: { name: string; adds: string; without: string }[] = [
  { name: "View transitions", adds: "An artifact grows smoothly into full screen", without: "it jumps to full screen" },
  { name: "@starting-style", adds: "A control bar slides in as it appears", without: "it appears in place" },
  { name: "field-sizing", adds: "A text box grows with what's typed", without: "it keeps its size and scrolls" },
  { name: "interpolate-size", adds: "Sections open smoothly to their natural height", without: "they open without the animation" },
  { name: "scrollbar-color", adds: "The slim blue scrollbar", without: "the browser's own scrollbar" },
];
