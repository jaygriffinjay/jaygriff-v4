"use client";

import { useId, useState } from "react";
import { Text } from "@/components/typography";
import { DotIcon } from "@/components/site/dot-icon";
import { cn } from "@/lib/utils";
import styles from "./folds.module.css";

type Part = { label: string; content: React.ReactNode };

/** What's folded away: still in the page, only out of reach while closed */
function Fold({ id, open, children }: { id: string; open: boolean; children: React.ReactNode }) {
  return (
    <div id={id} className={styles.fold} data-open={open || undefined} inert={!open}>
      <div className={styles.clip}>
        <div className={styles.inside}>{children}</div>
      </div>
    </div>
  );
}

/** A row of small toggles, each opening its own part under the row. Any number can be open together. */
export function Toggles({ parts }: { parts: Part[] }) {
  const [open, setOpen] = useState<string[]>([]);
  const id = useId();
  const several = parts.length > 1;
  return (
    <div>
      <div className={styles.toggles}>
        {parts.map(({ label }, i) => {
          const isOpen = open.includes(label);
          return (
            <button
              key={label}
              type="button"
              className={styles.toggle}
              aria-expanded={isOpen}
              aria-controls={`${id}-${i}`}
              onClick={() => setOpen(isOpen ? open.filter((name) => name !== label) : [...open, label])}
            >
              {label}
              <DotIcon name="chevron" className={styles.chevron} />
            </button>
          );
        })}
      </div>
      {parts.map(({ label, content }, i) => (
        <Fold key={label} id={`${id}-${i}`} open={open.includes(label)}>
          {/* with several, each says which it is, as both can be open */}
          {several && <Text className={styles.label}>{label}</Text>}
          {content}
        </Fold>
      ))}
    </div>
  );
}

/** A dotted box with a tab for each part, one always showing. */
export function BoxTabs({ parts }: { parts: Part[] }) {
  const [chosen, setChosen] = useState(0);
  return (
    <div className={styles.box}>
      <div className={styles.tabs}>
        {parts.map(({ label }, i) => (
          <button
            key={label}
            type="button"
            className={styles.tab}
            aria-pressed={i === chosen}
            onClick={() => setChosen(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className={styles.panels}>
        {/* both take up the same spot, so the box is as tall as the longer one and doesn't jump */}
        {parts.map(({ label, content }, i) => (
          <div key={label} className={styles.panel} data-on={i === chosen || undefined} inert={i !== chosen}>
            {content}
          </div>
        ))}
      </div>
    </div>
  );
}

/** A title with a chevron after it, either of which opens what's under it, as a main section's does. Closed, a dotted
 * line ends the header; opened, that line grows into a box round what was folded away. `below` always shows, between
 * the title and the line. `open` starts it open. */
export function TitleFold({
  title,
  below,
  open: startOpen = false,
  className,
  children,
}: {
  title: string;
  below?: React.ReactNode;
  open?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(startOpen);
  const id = useId();
  return (
    <div>
      <button
        type="button"
        className={styles.titleToggle}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        <span className={cn(styles.titleText, className)}>{title}</span>
        <DotIcon name="chevronBold" className={styles.chevron} />
      </button>
      {below && <div className={styles.below}>{below}</div>}
      <div id={id} className={cn(styles.fold, styles.lineBox)} data-open={open || undefined} inert={!open}>
        <div className={styles.clip}>
          <div className={styles.boxed}>{children}</div>
        </div>
      </div>
    </div>
  );
}
