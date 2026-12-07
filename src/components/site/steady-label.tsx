"use client";

import { Fragment, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import styles from "./steady-label.module.css";

// The pieces a line can break between: after a space, and after a hyphen or dash, where browsers break too ("multi-" |
// "file"). Each piece keeps what follows it, so joining them gives back the text
const pieces = (text: string) => text.split(/(?<=[\s\-–—])/);

// The piece indexes where a copy's lines start, after the first: pieces whose box sits lower than the piece before
function lineStarts(copy: HTMLElement) {
  const node = copy.firstChild;
  if (!(node instanceof Text)) return [];
  const range = document.createRange();
  const starts: number[] = [];
  let top: number | null = null;
  let offset = 0;
  pieces(node.data).forEach((piece, index) => {
    const word = piece.trimEnd();
    if (word) {
      range.setStart(node, offset);
      range.setEnd(node, offset + word.length);
      const wordTop = range.getBoundingClientRect().top;
      if (top !== null && wordTop > top + 1) starts.push(index);
      top = wordTop;
    }
    offset += piece.length;
  });
  return starts;
}

/**
 * A nav link's text that doesn't jump when it becomes the current, bold one. Bold is wider, so a title that just fits
 * would wrap the moment it became current and unwrap when it stopped, jolting everything under it.
 *
 * Invisible copies measure it. Whenever the title wraps, it's broken where the bold copy breaks, current or not (each
 * line fits, since regular is narrower), so no word moves between lines when it turns bold; on its own, regular would
 * often fit a word more on the first line. When bold takes more lines than regular, the lines after the first also
 * hang indented, to show it's one item. A title that fits on one line in bold is left alone. Used by the contents list
 * and the notes sidebar.
 */
export function SteadyLabel({ text }: { text: string }) {
  const regular = useRef<HTMLSpanElement>(null);
  const bold = useRef<HTMLSpanElement>(null);
  const boldHung = useRef<HTMLSpanElement>(null);
  // null: the title fits on one line in bold, so it's left as it is
  const [layout, setLayout] = useState<{ starts: number[]; hung: boolean } | null>(null);

  useLayoutEffect(() => {
    const copies = [regular.current, bold.current, boldHung.current];
    if (copies.some((el) => !el)) return;
    const [regularEl, boldEl, boldHungEl] = copies as HTMLSpanElement[];
    const measure = () => {
      const boldStarts = lineStarts(boldEl);
      const hung = boldStarts.length > lineStarts(regularEl).length;
      const starts = hung ? lineStarts(boldHungEl) : boldStarts;
      const next = starts.length ? { starts, hung } : null;
      setLayout((prev) =>
        prev?.hung === next?.hung && prev?.starts.join() === next?.starts.join() ? prev : next,
      );
    };
    measure();
    // The column's width changes the breaks, and so does the web font arriving
    const observer = new ResizeObserver(measure);
    observer.observe(boldEl);
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [text]);

  const parts = pieces(text);
  const lines = layout && [0, ...layout.starts].map((start, i, all) => parts.slice(start, all[i + 1]).join("").trimEnd());

  return (
    <span className={styles.label}>
      <span className={cn(styles.cell, layout?.hung && styles.hung)}>
        {lines
          ? lines.map((line, i) => (
              <Fragment key={i}>
                {i > 0 && <br />}
                {line}
              </Fragment>
            ))
          : text}
      </span>
      {/* holds the height bold would need, so becoming current never adds a line */}
      <span ref={bold} aria-hidden="true" className={cn(styles.cell, styles.copy, styles.bold)}>
        {text}
      </span>
      <span ref={regular} aria-hidden="true" className={cn(styles.cell, styles.copy, styles.regular, styles.measure)}>
        {text}
      </span>
      <span ref={boldHung} aria-hidden="true" className={cn(styles.cell, styles.copy, styles.bold, styles.hung, styles.measure)}>
        {text}
      </span>
    </span>
  );
}
