"use client";

import { useId, useState } from "react";
import { Lead } from "@/components/typography";
import { TitleToggle } from "./title-trigger";
import styles from "./title-disclosure.module.css";

/**
 * A main section's title row, and what the page is folded away under it: the title or its chevron opens it in place,
 * between the title and the rule. `heading` is the title itself, `className` the row's (page-header.tsx). Closed on
 * every visit. The two are siblings with no wrapper, so the title still measures its room from the header.
 */
export function TitleDisclosure({
  title,
  heading,
  className,
  children,
}: {
  title: string;
  heading: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <>
      <div className={className} data-title-row>
        {heading}
        <TitleToggle label={`About this page: ${title}`} open={open} controls={id} onToggle={() => setOpen(!open)} />
      </div>
      {/* inert while closed: it's still in the page, only folded to no height */}
      <div id={id} className={styles.fold} data-open={open || undefined} inert={!open}>
        <div className={styles.clip}>
          <Lead className={styles.text}>{children}</Lead>
        </div>
      </div>
    </>
  );
}
