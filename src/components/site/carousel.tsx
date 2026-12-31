"use client";

import { Children, useCallback, useContext, useEffect, useRef, useState } from "react";
import NextLink from "next/link";
import { dissolveMask } from "@/lib/dots";
import { cn } from "@/lib/utils";
import { DotIcon } from "./dot-icon";
import { FullscreenLayer } from "./fullscreen";
import styles from "./carousel.module.css";

// How long a step's smooth scroll takes at most, in ms
const STEP_TIME = 600;

/** The line's padding at either side; where its first card starts, after a `lead` if it has one; a card's width with the gap
 * after it; and how far in from the sides whole cards sit, while there are more both ways: as far as the padding where that
 * has room for the edges to dissolve (3rem or more), and otherwise as many cards as fit are in the middle, with at least
 * 40px either side for that */
function measure(el: HTMLElement, lead: boolean) {
  const style = getComputedStyle(el);
  const gap = parseFloat(style.columnGap) || 0;
  const padding = parseFloat(style.paddingLeft);
  const first = el.children[lead ? 1 : 0]?.getBoundingClientRect();
  const origin = lead && first ? first.left - el.getBoundingClientRect().left + el.scrollLeft : padding;
  const card = (first?.width ?? 0) + gap;
  const fit = Math.max(1, Math.floor((el.clientWidth - 80 + gap) / card));
  const inset = padding >= 48 ? padding : Math.max(padding, (el.clientWidth - fit * card + gap) / 2);
  return { padding, origin, card, gap, inset };
}

/** Cards in a line (`li`s): a finger swipes them, a trackpad scrolls them freely, and a mouse has arrows too, each only
 * there while there's more that way. A last card that goes to all of them ends up under the forward arrow, so clicking
 * through to the end and once more goes there. The caller sizes the cards; the module says what else it can set. A card
 * that opens something fullscreen opens it outside the part that scrolls. `still` only holds the place, while the cards
 * load. With `dissolve`, the line breaks up into dots at its sides, with a big arrow over the end of them
 * (/notes/carousel-ends), and the arrows go straight to the next card, with no scrolling; at the end of the line, that arrow
 * stays where it is and goes to `all`, as the last card does. How far the line runs out is measured for the cards, as
 * --carousel-edge. With `lead`, the first child isn't a card but something before them, of any width, or of none, in the
 * room the line has there (/notes/related-heading) */
export function Carousel({
  label,
  still = false,
  dissolve = false,
  lead = false,
  all,
  className,
  children,
}: {
  label?: string;
  still?: boolean;
  dissolve?: boolean;
  lead?: boolean;
  all?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const list = useRef<HTMLUListElement>(null);
  const [more, setMore] = useState({ back: false, on: false });
  // Where the last step is going, and when it set off
  const aim = useRef({ left: 0, at: -STEP_TIME });
  // The menu has a layer of its own, outside what it scrolls
  const outer = useContext(FullscreenLayer);
  const [layer, setLayer] = useState<HTMLElement | null>(null);
  const count = Children.count(children);

  const look = useCallback(() => {
    const el = list.current;
    if (!el) return;
    const left = el.scrollLeft;
    const rest = el.scrollWidth - el.clientWidth - left;
    setMore({ back: left > 4, on: rest > 4 });
    // both edges dissolve in a line that scrolls, but at its start there's nothing before the first card to. A lead that's
    // in the room there is whole until it scrolls
    if (dissolve) {
      const { padding, origin, inset } = measure(el, lead);
      const before = lead && origin < padding + 1 ? 0 : origin;
      el.style.setProperty("--dissolve-start", `${Math.min(inset, before + left)}px`);
      el.style.setProperty("--dissolve-end", `${left + rest > 4 ? inset : padding}px`);
    }
  }, [dissolve, lead]);

  // Whether there's more to see depends on the width too, and on the cards: some can come before the rest
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const observer = new ResizeObserver(look);
    observer.observe(el);
    return () => observer.disconnect();
  }, [count, look]);

  // The edges' masks, as wide as what's either side of the whole cards
  useEffect(() => {
    const el = list.current;
    if (!el || !dissolve) return;
    let drawn = 0;
    const draw = () => {
      const { padding, inset } = measure(el, lead);
      if (inset === drawn) return;
      drawn = inset;
      el.style.setProperty("--carousel-edge", `${padding}px`);
      const back = dissolveMask("left", inset);
      const on = dissolveMask("right", inset);
      if (!back || !on) return;
      el.style.setProperty("--dissolve-back", back.image);
      el.style.setProperty("--dissolve-on", on.image);
      el.style.setProperty("--dissolve-width", `${inset}px`);
      el.style.setProperty("--dissolve-height", `${on.height}px`);
    };
    const observer = new ResizeObserver(draw);
    observer.observe(el);
    return () => observer.disconnect();
  }, [dissolve, lead]);

  // By as many whole cards as fit, or by one in a line that dissolves, to a card's edge, wherever a free scroll left them.
  // A click while the last step is still on its way goes on from where that one ends, so quick clicks each count
  function step(way: 1 | -1, now: number) {
    const el = list.current;
    if (!el?.firstElementChild) return;
    const { padding, origin, card: width, gap, inset } = measure(el, lead);
    const room = el.clientWidth - padding - parseFloat(getComputedStyle(el).paddingRight);
    // where a card's edge goes, past the line's own start
    const shift = dissolve ? inset - origin : 0;
    const now0 = now - aim.current.at < STEP_TIME ? aim.current.left : el.scrollLeft;
    const from = (now0 + shift) / width;
    const end = el.scrollWidth - el.clientWidth;
    const by = dissolve ? 1 : Math.max(1, Math.floor((room + gap) / width + 0.02));
    // the card at that edge, or the one cut off by it; a hair's breadth off is on it. The end is rarely on one, so back from
    // there goes from the nearest
    const atEnd = now0 > end - 4;
    const card0 = way === 1 ? Math.max(0, Math.floor(from + 0.02)) : atEnd ? Math.round(from) : Math.ceil(from - 0.02);
    const to = Math.min(Math.max(0, (card0 + way * by) * width - shift), end);
    // and a step that would stop just short of the end goes all the way, as does one back to a lead
    const left = way === 1 && end - to < width / 2 ? end : lead && way === -1 && to < width / 2 ? 0 : to;
    const smooth = !dissolve && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // a jump is over as soon as it starts
    aim.current = { left, at: smooth ? now : -STEP_TIME };
    el.scrollTo({ left, behavior: smooth ? "smooth" : "instant" });
  }

  return (
    <div
      className={cn(styles.carousel, className)}
      data-still={still || undefined}
      data-dissolve={dissolve || undefined}
    >
      <FullscreenLayer value={outer ?? layer}>
        <ul ref={list} className={styles.track} onScroll={look} aria-label={label}>
          {children}
        </ul>
      </FullscreenLayer>
      {!still && more.back && (
        <button
          type="button"
          className={styles.arrow}
          data-way="back"
          aria-label="Back"
          onClick={(event) => step(-1, event.timeStamp)}
        >
          <DotIcon name={dissolve ? "chevronBold" : "chevron"} className={styles.arrowBack} />
        </button>
      )}
      {!still && more.on && (
        <button
          type="button"
          className={styles.arrow}
          data-way="on"
          aria-label="More"
          onClick={(event) => step(1, event.timeStamp)}
        >
          <DotIcon name={dissolve ? "chevronBold" : "chevron"} />
        </button>
      )}
      {/* the last card's chevron, really: the card itself is the link for the keyboard and screen readers */}
      {dissolve && all && !more.on && (
        <NextLink href={all} className={styles.arrow} data-way="on" data-all="" aria-hidden tabIndex={-1}>
          <DotIcon name="chevronBold" />
        </NextLink>
      )}
      {!outer && <div ref={setLayer} />}
    </div>
  );
}
