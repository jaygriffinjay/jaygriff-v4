import { useEffect, useState } from "react";

// Scroll distance in px that still counts as the top of the page
const AT_TOP = 40;
// How far down the window, as a share of its height, a heading has to pass to make its section the one being read
const READING_LINE = 0.3;
// Slack in px for "scrolled as far as it goes", for fractional scroll positions
const AT_BOTTOM = 2;

// Picking a contents entry pins it, in every list on the page (the rail, the panel, the phone menu), until the reader
// scrolls themselves. The jump it causes is the page scrolling on its own, and near the end it can't bring the heading
// up to the reading line, so without the pin the list would light up a different section than the one picked
const PIN = "active-heading:pin";

/** Marks a heading as the one being read until the reader next scrolls by hand. Call it when a contents link is followed. */
export function pinHeading(id: string) {
  window.dispatchEvent(new CustomEvent(PIN, { detail: id }));
}

/**
 * The id of the heading the reader is at: the title at the top of the page; at the very bottom, the last heading in view,
 * since the last sections are too short to scroll up to the reading line; otherwise the last heading that has passed the
 * reading line, so the section being read. `ids` are the headings after the title, in page order.
 */
export function useActiveHeading(titleId: string, ids: string[]) {
  // Tied to the title it was set for, so a new page starts at its own title without an effect resetting it
  const [active, setActive] = useState({ titleId, id: titleId });
  const activeId = active.titleId === titleId ? active.id : titleId;
  const key = ids.join("\n");

  useEffect(() => {
    if (!titleId) return;
    const set = (id: string) => setActive((prev) => (prev.titleId === titleId && prev.id === id ? prev : { titleId, id }));
    const headings = key
      .split("\n")
      .map((id) => document.getElementById(id))
      .filter((heading): heading is HTMLElement => heading !== null);

    let pinned: string | null = null;
    let frame = 0;

    const update = () => {
      frame = 0;
      if (pinned) return set(pinned);
      if (window.scrollY < AT_TOP || !headings.length) return set(titleId);
      const height = window.innerHeight;
      const atBottom = window.scrollY + height >= document.documentElement.scrollHeight - AT_BOTTOM;
      const line = atBottom ? height : height * READING_LINE;
      let current = titleId;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= line) current = heading.id;
        else break;
      }
      set(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    // Only the reader's own scrolling lets go of a pin, not the jump the pin was set for
    const unpin = () => {
      if (!pinned) return;
      pinned = null;
      schedule();
    };
    const onKey = (event: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) unpin();
    };
    const onPin = (event: Event) => {
      pinned = (event as CustomEvent<string>).detail;
      schedule();
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("wheel", unpin, { passive: true });
    window.addEventListener("touchmove", unpin, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener(PIN, onPin);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("wheel", unpin);
      window.removeEventListener("touchmove", unpin);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(PIN, onPin);
    };
  }, [titleId, key]);

  return [activeId, (id: string) => setActive({ titleId, id })] as const;
}
