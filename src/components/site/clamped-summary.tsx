"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./clamped-summary.module.css";

/**
 * A card's summary, cut to a few lines. Where it's cut, the last letters dim out under a blue ellipsis that sits
 * right after them, wherever the last line happens to end, to say there's more behind the card. A summary that fits
 * gets nothing. Tried against other endings, and tuned, on /notes/truncation-cues.
 */
export function ClampedSummary({ text }: { text: string }) {
  const summary = useRef<HTMLSpanElement>(null);
  // How far from the box's left the last visible line of text ends, in px; null while the summary fits. It can only be
  // measured in the browser, so the ellipsis shows a moment after the page does
  const [end, setEnd] = useState<number | null>(null);

  useEffect(() => {
    const el = summary.current;
    if (!el) return;
    const measure = () => {
      if (el.scrollHeight <= el.clientHeight + 1) return setEnd(null);
      const box = el.getBoundingClientRect();
      // One rectangle per line of text, the lines cut off below the box included
      const range = document.createRange();
      range.selectNodeContents(el);
      const visible = [...range.getClientRects()].filter((line) => line.width > 0 && line.top < box.bottom - 1);
      const last = visible.pop();
      setEnd(last ? Math.round(last.right - box.left) : null);
    };
    measure();
    // A late font can rewrap the text without changing the box's size
    document.fonts.ready.then(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <span className={styles.box} style={end === null ? undefined : ({ "--end": `${end}px` } as React.CSSProperties)}>
      <span ref={summary} className={styles.summary}>
        {text}
      </span>
      {end !== null && (
        <span aria-hidden="true" className={styles.ellipsis}>
          {/* one drawing, not typed (the font's dots are square) and not three boxes (each rounds to whole pixels on its own, so they come out uneven) */}
          <svg viewBox="0 0 31 7" className={styles.dots}>
            <rect x="0" width="7" height="7" rx="3.5" />
            <rect x="12" width="7" height="7" rx="3.5" />
            <rect x="24" width="7" height="7" rx="3.5" />
          </svg>
        </span>
      )}
    </span>
  );
}
