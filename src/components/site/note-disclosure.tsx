"use client";

import { useId, useState } from "react";
import { TitleToggle } from "./title-trigger";
import styles from "./note-disclosure.module.css";

/**
 * A note's header with something folded away in it (my own words on the note): the title or its chevron opens it.
 * Closed, a dotted line ends the header, as on any page; opened, that same line grows into a box round what was folded.
 * `heading` is the title itself, `className` its row's (page-header.tsx), `below` what always shows between the title
 * and the line. Closed on every visit.
 */
export function NoteDisclosure({
  label,
  heading,
  below,
  className,
  children,
}: {
  /** What the title opens, for screen readers */
  label: string;
  heading: React.ReactNode;
  below?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <>
      <div className={className}>
        {heading}
        <TitleToggle label={label} open={open} controls={id} onToggle={() => setOpen(!open)} />
      </div>
      {below}
      {/* inert while closed: it's still in the page, only folded to no height */}
      <div id={id} className={styles.box} data-open={open || undefined} inert={!open}>
        <div className={styles.clip}>
          <div className={styles.inside}>{children}</div>
        </div>
      </div>
    </>
  );
}
