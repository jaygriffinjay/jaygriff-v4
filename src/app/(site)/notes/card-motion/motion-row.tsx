"use client";

import { useEffect, useRef } from "react";
import { ease } from "@/lib/dots";
import { useMoves } from "./motion-gate";
import styles from "./motion-row.module.css";

export type Hover = "ring" | "lift" | "grow" | "tilt" | "shape" | "light" | "front";
export type Advance = "jump" | "slide" | "fold" | "sink" | "drop" | "fan" | "lean";

/** How long a step along the row takes, in ms */
const STEP = 450;
/** The furthest a card leans while the row moves, in degrees */
const LEAN = 7;

/** The real related cards, with one way of answering a mouse or of moving along. The module does the moving, from what's
 * measured here: --out on each card's place, from -1 (a card's width or more out past the left of the whole ones) through
 * 0 (whole) to 1 (past the right); --lean on the row, in degrees; and --x and --y on the place under the mouse, -1 to 1 */
export function MotionRow({
  hover = "ring",
  advance = "jump",
  children,
}: {
  hover?: Hover;
  advance?: Advance;
  children: React.ReactNode;
}) {
  const row = useRef<HTMLDivElement>(null);
  const moves = useMoves();
  const glides = moves && advance !== "jump";

  // The carousel jumps to the next card. The ways of moving there need it to glide instead
  useEffect(() => {
    const list = row.current?.querySelector("ul");
    if (!list || !glides) return;
    let frame = 0;
    const glide = (to: number) => {
      cancelAnimationFrame(frame);
      const from = list.scrollLeft;
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / STEP));
        list.scrollLeft = from + (to - from) * ease(t);
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    list.scrollTo = ((options: ScrollToOptions) => glide(options.left ?? 0)) as typeof list.scrollTo;
    return () => {
      cancelAnimationFrame(frame);
      // back to the one every element has
      Reflect.deleteProperty(list, "scrollTo");
    };
  }, [glides]);

  // How far out each card is, as the row scrolls
  useEffect(() => {
    const list = row.current?.querySelector("ul");
    if (!list || advance === "jump" || advance === "slide" || advance === "lean") return;
    const place = () => {
      const box = list.getBoundingClientRect();
      const padding = parseFloat(getComputedStyle(list).paddingLeft);
      // how far in whole cards sit, which the carousel measures; at either end of the row they go up to its padding
      const inset = parseFloat(list.style.getPropertyValue("--dissolve-width")) || padding;
      const left = box.left + Math.min(inset, padding + list.scrollLeft);
      const right = box.right - Math.min(inset, padding + list.scrollWidth - list.clientWidth - list.scrollLeft);
      for (const item of list.children as HTMLCollectionOf<HTMLElement>) {
        const card = item.getBoundingClientRect();
        const past = Math.max(0, card.right - right) - Math.max(0, left - card.left);
        item.style.setProperty("--out", Math.max(-1, Math.min(1, past / card.width)).toFixed(3));
      }
    };
    // on the next frame, once the carousel has measured the row at its new width
    const observer = new ResizeObserver(() => requestAnimationFrame(place));
    observer.observe(list);
    list.addEventListener("scroll", place, { passive: true });
    return () => {
      observer.disconnect();
      list.removeEventListener("scroll", place);
    };
  }, [advance]);

  // How fast the row is going, evened out from frame to frame, until it's still again
  useEffect(() => {
    const list = row.current?.querySelector("ul");
    if (!list || advance !== "lean") return;
    let frame = 0;
    let last = list.scrollLeft;
    let time = 0;
    let lean = 0;
    const tick = (now: number) => {
      const passed = Math.max(1, now - time);
      const speed = (list.scrollLeft - last) / passed;
      last = list.scrollLeft;
      time = now;
      const aim = Math.max(-LEAN, Math.min(LEAN, speed * 6));
      lean += (aim - lean) * (1 - Math.exp(-passed / 70));
      const still = Math.abs(lean) < 0.05 && speed === 0;
      list.style.setProperty("--lean", still ? "0deg" : `${lean.toFixed(2)}deg`);
      frame = still ? 0 : requestAnimationFrame(tick);
    };
    const start = () => {
      if (frame) return;
      time = performance.now();
      frame = requestAnimationFrame(tick);
    };
    list.addEventListener("scroll", start, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      list.removeEventListener("scroll", start);
    };
  }, [advance]);

  // Where on a card the mouse is
  useEffect(() => {
    const list = row.current?.querySelector("ul");
    if (!list || hover !== "tilt") return;
    const move = (event: PointerEvent) => {
      const item = (event.target as Element).closest("li");
      if (!item || event.pointerType === "touch") return;
      const box = item.getBoundingClientRect();
      item.style.setProperty("--x", (((event.clientX - box.left) / box.width) * 2 - 1).toFixed(3));
      item.style.setProperty("--y", (((event.clientY - box.top) / box.height) * 2 - 1).toFixed(3));
    };
    list.addEventListener("pointermove", move);
    return () => list.removeEventListener("pointermove", move);
  }, [hover]);

  return (
    <div ref={row} className={styles.row} data-hover={hover} data-advance={advance} data-moves={moves || undefined}>
      {children}
    </div>
  );
}
