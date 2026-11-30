import { useSyncExternalStore } from "react";

/**
 * What the person is using, never the window's width alone. Keep in step with the `touch` and `handheld` variants in
 * globals.css.
 *
 * - touch: the main input is a finger (a phone, a tablet), not a mouse or trackpad (a desktop, a touch laptop, an iPad
 *   with a trackpad). `(pointer: coarse)` alone, not with `(hover: none)`: some Android phones report that they can hover.
 * - handheld: touch on a phone-sized screen, its shorter side under 600px (Android's own tablet cutoff; phones are
 *   about 360-440, the smallest iPad 744). Either side, so a phone in landscape still counts; a desktop never does,
 *   however narrow the window.
 */
export const queries = {
  touch: "(pointer: coarse)",
  handheld: "(pointer: coarse) and (width < 600px), (pointer: coarse) and (height < 600px)",
} as const;

export type Query = keyof typeof queries;

/** For event handlers and effects: the answer right now. */
export const matches = (query: Query) => window.matchMedia(queries[query]).matches;

/**
 * For render: the answer, updating when it changes (dev tools' device mode, a phone turning, an iPad's split screen).
 * The server and the first render in the browser can't know it and say no, so a phone renders once as a desktop and
 * then again. Use it for things that only show after an interaction, like which kind of panel a button opens; for what's
 * on the screen from the start, use the `touch:` and `handheld:` CSS variants instead, which don't flash.
 */
export function useMedia(query: Query) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(queries[query]);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => matches(query),
    () => false,
  );
}
