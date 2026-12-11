"use client";

import NextLink from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./trailing-ellipsis.module.css";

// The blocks a marker can end; it goes at the end of the one holding the last text, never inside a link or bold
const BLOCKS = "p, li, blockquote, dd, td, th, h1, h2, h3, h4, h5, h6";

/**
 * An excerpt's cut, as on the cards: the last letters dim out under a blue marker straight after them, here a link to
 * the rest. It's placed in the text itself, at the end of the last paragraph, so it follows the words however they
 * wrap. An excerpt that ends in code gets it on a line of its own under the code, where the shadow would smear the
 * code block's colour.
 */
export function TrailingEllipsis({
  href,
  more,
  unit = "words",
  children,
}: {
  href: string;
  more: number;
  /** What's counted: words of prose, or a code page's sections. */
  unit?: "words" | "sections";
  children: React.ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState<HTMLElement | "below" | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) => (node.textContent?.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
    });
    let last: Node | null = null;
    while (walker.nextNode()) last = walker.currentNode;
    const parent = last?.parentElement;
    if (!parent) return;
    if (parent.closest("pre")) return setSpot("below");
    const block = parent.closest(BLOCKS) ?? parent;
    // a container of our own at the end of that block, for the marker to render into
    const holder = document.createElement("span");
    block.append(holder);
    setSpot(holder);
    return () => holder.remove();
  }, []);

  const count = more.toLocaleString("en-US");
  // "1 section", "2 sections"
  const noun = more === 1 ? unit.slice(0, -1) : unit;
  const marker = (inline: boolean) => (
    <NextLink
      href={href}
      aria-label={`${count} more ${noun}`}
      title={`${count} more ${noun}`}
      className={inline ? styles.ellipsis : styles.below}
    >
      {/* a word joiner, so the marker can't wrap away from the last word: a line can break between "." and "[",
          so a description (a whole sentence) left the marker alone on the next line, where a prose cut (ending in a
          letter) never did */}
      {inline && "⁠"}[… {count} {noun}]
    </NextLink>
  );

  return (
    <div ref={box}>
      {children}
      {spot === "below" ? marker(false) : spot && createPortal(marker(true), spot)}
    </div>
  );
}
