import { useEffect, useEffectEvent, useState } from "react";

/** For a popover's `collisionAvoidance`: it stays where it opened. Otherwise it moves to keep inside the part of the page
 * in view, so once zoomed in on, it follows you around. What opens it has to have room for it without that, or slide it over
 * to fit (slideToFit) */
export const STAY_PUT = { side: "none", align: "none", fallbackAxisSide: "none" } as const;

// The least room between a popover and the window's right edge, in pixels
const EDGE = 12;

/** For a popover's `alignOffset`, when it starts in line with what opened it: as much as `offset`, or as far back as it needs
 * to fit in the window. Measured in the page, which zooming in doesn't change */
export function slideToFit(opener: Element | null, width: number, offset = 0) {
  if (!opener) return offset;
  return Math.min(offset, document.documentElement.clientWidth - EDGE - width - opener.getBoundingClientRect().left);
}

/** Whether what would close a popover is only a finger dragging outside it: someone moving around the zoomed-in page. (A tap
 * outside comes as a mouse event) */
export const isDrag = (event: Event) => event.type.startsWith("touch");

// How long after the page changes size a scroll can still be the browser keeping its place, in ms
const SETTLE = 100;

/** Closes something opened from a bar that stays put while the page scrolls, once it does: it would follow the reader down
 * the page. Not when the page only got taller or shorter, as with a layout's switches, which can move the scroll too. Not
 * scrolling inside it either, which the window doesn't hear */
export function useCloseOnScroll(open: boolean, close: () => void) {
  const scrolled = useEffectEvent(close);
  useEffect(() => {
    if (!open) return;
    let resized = -SETTLE;
    let height = document.body.offsetHeight;
    const measure = () => {
      if (document.body.offsetHeight === height) return;
      height = document.body.offsetHeight;
      resized = performance.now();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    const listener = () => {
      // the scroll can come before the observer hears of the new size
      measure();
      if (performance.now() - resized > SETTLE) scrolled();
    };
    window.addEventListener("scroll", listener, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", listener);
    };
  }, [open]);
}

/** A popover's open state, for one that stays where it opened (with STAY_PUT) until the page scrolls */
export function useSteadyPopover() {
  const [open, setOpen] = useState(false);
  useCloseOnScroll(open, () => setOpen(false));
  return {
    open,
    onOpenChange: (next: boolean, { event }: { event: Event }) => {
      if (next || !isDrag(event)) setOpen(next);
    },
  };
}
