/** The nearest box around `el` that scrolls it vertically (a side column's list, a panel), or null when only the page does. */
export function scrollBox(el: HTMLElement) {
  for (let box = el.parentElement; box && box !== document.body; box = box.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(box).overflowY)) return box;
  }
  return null;
}

/**
 * Scrolls `box`, and only `box`, so `item` sits in its middle, when the item is out of view or within `margin` px of an
 * edge; leaves it alone otherwise. Unlike scrollIntoView, the page itself never moves.
 */
export function revealIn(box: HTMLElement, item: Element, { margin = 0, smooth = false } = {}) {
  const view = box.getBoundingClientRect();
  const rect = item.getBoundingClientRect();
  if (rect.top >= view.top + margin && rect.bottom <= view.bottom - margin) return;
  const top = box.scrollTop + rect.top - view.top - (view.height - rect.height) / 2;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  box.scrollTo({ top, behavior: smooth && !reduce ? "smooth" : "auto" });
}
