"use client";

import { Children, useContext, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { DotIcon } from "./dot-icon";
import { FullscreenLayer } from "./fullscreen";
import styles from "./carousel.module.css";

// How long a step's smooth scroll takes at most, in ms
const STEP_TIME = 600;

/** Cards in a line (`li`s): a finger swipes them, a trackpad scrolls them freely, and a mouse has arrows too, each only
 * there while there's more that way. A last card that goes to all of them ends up under the forward arrow, so clicking
 * through to the end and once more goes there. The caller sizes the cards; the module says what else it can set. A card
 * that opens something fullscreen opens it outside the part that scrolls. `still` only holds the place, while the cards
 * load */
export function Carousel({
  label,
  still = false,
  className,
  children,
}: {
  label?: string;
  still?: boolean;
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

  function look() {
    const el = list.current;
    if (!el) return;
    setMore({ back: el.scrollLeft > 4, on: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }

  // Whether there's more to see depends on the width too, and on the cards: some can come before the rest
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const observer = new ResizeObserver(look);
    observer.observe(el);
    return () => observer.disconnect();
  }, [count]);

  // By as many whole cards as fit, to a card's edge, wherever a free scroll left them. A click while the last step is still
  // on its way goes on from where that one ends, so quick clicks each count
  function step(way: 1 | -1, now: number) {
    const el = list.current;
    const card = el?.firstElementChild;
    if (!el || !card) return;
    const style = getComputedStyle(el);
    const gap = parseFloat(style.columnGap) || 0;
    const width = card.getBoundingClientRect().width + gap;
    const room = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const from = (now - aim.current.at < STEP_TIME ? aim.current.left : el.scrollLeft) / width;
    const fit = Math.max(1, Math.floor((room + gap) / width + 0.02));
    // the card at the left edge, or the one cut off by it; a hair's breadth off an edge is on it
    const card0 = way === 1 ? Math.floor(from + 0.02) : Math.ceil(from - 0.02);
    const left = Math.min(Math.max(0, (card0 + way * fit) * width), el.scrollWidth - el.clientWidth);
    aim.current = { left, at: now };
    el.scrollTo({
      left,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }

  return (
    <div className={cn(styles.carousel, className)} data-still={still || undefined}>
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
          <DotIcon name="chevron" className={styles.arrowBack} />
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
          <DotIcon name="chevron" />
        </button>
      )}
      {!outer && <div ref={setLayer} />}
    </div>
  );
}
