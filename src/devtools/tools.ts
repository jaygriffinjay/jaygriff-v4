import { BackdropPanel, BackdropRun } from "./backdrop/backdrop";

/**
 * Every dev tool, in the menu's order. A tool has two parts:
 *
 * - `Run`, mounted only while the tool is switched on, menu open or not: whatever it changes on the page (an attribute
 *   on <html>, a class), it undoes when it unmounts, so switching it off leaves the site as it is.
 * - `Panel`, its controls, shown when its name is clicked in the menu.
 *
 * A tool changes only what this browser shows, never content (that belongs in goatboat), and works through what the
 * site already exposes (its CSS custom properties, data attributes on the page), so nothing in the site refers to it.
 *
 * To add one: a folder beside backdrop/ with its parts and module, and an entry here.
 */
export const TOOLS = [
  {
    id: "backdrop",
    name: "Backdrop",
    description: "Try other backdrops behind the (site) pages, from the wide breakpoint up. [ and ] step through them.",
    Run: BackdropRun,
    Panel: BackdropPanel,
  },
] as const;

export type ToolId = (typeof TOOLS)[number]["id"];
