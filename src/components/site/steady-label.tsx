"use client";

import { Fragment, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import styles from "./steady-label.module.css";

// The word indexes where a copy's lines start, after the first: words whose box sits lower than the word before
function lineStarts(copy: HTMLElement) {
  const node = copy.firstChild;
  if (!(node instanceof Text)) return [];
  const range = document.createRange();
  const starts: number[] = [];
  let top: number | null = null;
  let offset = 0;
  node.data.split(" ").forEach((word, index) => {
    if (word) {
      range.setStart(node, offset);
      range.setEnd(node, offset + word.length);
      const wordTop = range.getBoundingClientRect().top;
      if (top !== null && wordTop > top + 1) starts.push(index);
      top = wordTop;
    }
    offset += word.length + 1;
  });
  return starts;
}

/**
 * A nav link's text that doesn't jump when it becomes the current, bold one. Bold is wider, so a title that just fits
 * would wrap the moment it became current and unwrap when it stopped, jolting everything under it.
 *
 * Invisible copies measure it. When bold takes more lines than regular, the title is always laid out as it would be in
 * bold: broken where the bold copy breaks (each line fits, since regular is narrower), with lines after the first hung
 * indented to show it's one item. Otherwise it wraps as usual with no indent, and the bold copy only holds its height.
 * Used by the contents list and the notes sidebar.
 */
export function SteadyLabel({ text }: { text: string }) {
  const regular = useRef<HTMLSpanElement>(null);
  const bold = useRef<HTMLSpanElement>(null);
  const boldHung = useRef<HTMLSpanElement>(null);
  // null: bold wraps no more than regular, so the text wraps as usual
  const [starts, setStarts] = useState<number[] | null>(null);

  useLayoutEffect(() => {
    const copies = [regular.current, bold.current, boldHung.current];
    if (copies.some((el) => !el)) return;
    const [regularEl, boldEl, boldHungEl] = copies as HTMLSpanElement[];
    const measure = () => {
      const extraLine = lineStarts(boldEl).length > lineStarts(regularEl).length;
      const next = extraLine ? lineStarts(boldHungEl) : null;
      setStarts((prev) => (prev?.join() === next?.join() ? prev : next));
    };
    measure();
    // The column's width changes the breaks, and so does the web font arriving
    const observer = new ResizeObserver(measure);
    observer.observe(boldEl);
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [text]);

  const words = text.split(" ");
  const lines = starts && [0, ...starts].map((start, i, all) => words.slice(start, all[i + 1]).join(" "));

  return (
    <span className={styles.label}>
      <span className={cn(styles.cell, lines && styles.hung)}>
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
