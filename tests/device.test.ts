import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";

import { matches, queries } from "@/lib/device";

type Profile = { width: number; height: number; pointer: "coarse" | "fine" };

// The window sizes (in CSS pixels) and main input of real devices, as the browser reports them
const devices: Record<string, Profile> = {
  "iPhone SE": { width: 375, height: 667, pointer: "coarse" },
  "iPhone Pro Max": { width: 440, height: 956, pointer: "coarse" },
  "phone in landscape": { width: 844, height: 390, pointer: "coarse" },
  "iPad mini": { width: 744, height: 1133, pointer: "coarse" },
  "iPad Air": { width: 820, height: 1180, pointer: "coarse" },
  "iPad mini in landscape": { width: 1133, height: 700, pointer: "coarse" },
  "iPad with a trackpad": { width: 820, height: 1180, pointer: "fine" },
  "desktop, narrow window": { width: 400, height: 800, pointer: "fine" },
  "desktop, wide window": { width: 1440, height: 900, pointer: "fine" },
};

/**
 * Whether a media query matches a device. Understands only what device.ts uses: a comma list (any part matching),
 * parts joined by "and", (pointer: …), (width < Npx) and (height < Npx). Anything else throws, so a new kind of query
 * fails here instead of quietly matching.
 */
function evaluate(query: string, device: Profile) {
  return query.split(",").some((part) =>
    part
      .trim()
      .split(" and ")
      .every((feature) => {
        const pointer = feature.match(/^\(pointer: (coarse|fine)\)$/);
        if (pointer) return device.pointer === pointer[1];
        const size = feature.match(/^\((width|height) < (\d+)px\)$/);
        if (size) return device[size[1] as "width" | "height"] < Number(size[2]);
        throw new Error(`The test can't evaluate ${feature}`);
      }),
  );
}

describe("touch", () => {
  // Checks: which devices count as touch: a finger is the main input.
  // Expected: phones and tablets yes; an iPad with a trackpad and desktops at any width, no.
  it.each([
    ["iPhone SE", true],
    ["iPhone Pro Max", true],
    ["phone in landscape", true],
    ["iPad mini", true],
    ["iPad Air", true],
    ["iPad mini in landscape", true],
    ["iPad with a trackpad", false],
    ["desktop, narrow window", false],
    ["desktop, wide window", false],
  ])("%s: %s", (name, expected) => {
    expect(evaluate(queries.touch, devices[name])).toBe(expected);
  });
});

describe("handheld", () => {
  // Checks: which devices count as handheld: touch, with the window's shorter side under 600px.
  // Expected: phones yes, either way up; tablets either way up, an iPad with a trackpad, and desktops at any width, no.
  it.each([
    ["iPhone SE", true],
    ["iPhone Pro Max", true],
    ["phone in landscape", true],
    ["iPad mini", false],
    ["iPad Air", false],
    ["iPad mini in landscape", false],
    ["iPad with a trackpad", false],
    ["desktop, narrow window", false],
    ["desktop, wide window", false],
  ])("%s: %s", (name, expected) => {
    expect(evaluate(queries.handheld, devices[name])).toBe(expected);
  });
});

describe("CSS and TypeScript agree", () => {
  const css = readFileSync(join(__dirname, "../src/app/globals.css"), "utf8");
  const variant = (name: string) => css.match(new RegExp(`@custom-variant ${name} \\(@media (.+)\\);`))?.[1];

  // Checks: the touch: variant in globals.css uses the same query as queries.touch in device.ts.
  // Expected: both are "(pointer: coarse)".
  it("touch", () => {
    expect(variant("touch")).toBe(queries.touch);
  });

  // Checks: the handheld: variant in globals.css uses the same query as queries.handheld in device.ts.
  // Expected: both are "(pointer: coarse) and (width < 600px), (pointer: coarse) and (height < 600px)".
  it("handheld", () => {
    expect(variant("handheld")).toBe(queries.handheld);
  });
});

describe("device queries live in one place", () => {
  // Every file under src, as a path relative to src
  function files(dir: string, base = dir): string[] {
    return readdirSync(dir).flatMap((name) => {
      const path = join(dir, name);
      return statSync(path).isDirectory() ? files(path, base) : [path.slice(base.length + 1)];
    });
  }

  // globals.css and device.ts define the queries; the responsive report is a notes page that writes about them
  const allowed = [
    "app/globals.css",
    "lib/device.ts",
    "app/(notes)/projects/jaygriff-v4/notes/responsive-report/page.tsx",
  ];

  // Checks: no file other than the allowed ones writes a hover or pointer media query by hand.
  // Expected: an empty list; anything else uses touch: or handheld:, or matches() / useMedia().
  it("no hand-written hover or pointer queries", () => {
    const src = join(__dirname, "../src");
    const offenders = files(src)
      .filter((path) => /\.(tsx?|css)$/.test(path) && !allowed.includes(path))
      .filter((path) => /\((any-)?(hover|pointer):/.test(readFileSync(join(src, path), "utf8")));
    expect(offenders).toEqual([]);
  });
});

describe("matches", () => {
  // Checks: matches("handheld") asks the browser about the handheld query, not some other one.
  // Expected: matchMedia is called with queries.handheld, and its answer (true) is returned.
  it("asks the browser with the named query", () => {
    const matchMedia = vi.fn((query: string) => ({ matches: query === queries.handheld }));
    vi.stubGlobal("window", { matchMedia });
    expect(matches("handheld")).toBe(true);
  });
});
