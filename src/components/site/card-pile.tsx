"use client";

import { useId, useState } from "react";
import { flushSync } from "react-dom";
import NextLink from "next/link";
import { cn } from "@/lib/utils";
import styles from "./card-pile.module.css";

/** One card in the pile: where it leads, its title and its one-line description; a stand-in leads nowhere. */
export type PileCard = { path: string; title: string; description: string | null; standIn?: boolean };

/**
 * A group of pages as a messy pile of cards, like papers on a desk: each a little turned and off-centre, the first on
 * top, with a line over it saying what they are. A click spreads them into a tidy grid, each card gliding to its place
 * (a view transition, where the browser has them); "Stack them" piles them up again. For a day's quieter pages in the
 * feed (/notes/sample-stacks, /notes/busy-day).
 */
export function CardPile({
  cards,
  label,
  explainer,
  className,
}: {
  cards: PileCard[];
  /** What they are, in a word or two: shown in caps with the count. Without it there's no line over the pile (for
   * a pile under a heading or chip of its own), only "Stack them" once it's spread out */
  label?: string;
  /** What they are, in a phrase, after the label */
  explainer?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  // a name for each card's transition, unique on the page; useId's colons aren't allowed in one
  const prefix = useId().replace(/[^a-zA-Z0-9]/g, "");

  // the change of layout inside a view transition, so each card moves from its place in the pile to the grid's
  const toggle = (next: boolean) => {
    if (!document.startViewTransition) return setOpen(next);
    document.startViewTransition(() => flushSync(() => setOpen(next)));
  };

  return (
    <div className={cn(styles.pile, className)} data-open={open ? "" : undefined}>
      {(label || open) && (
        <div className={styles.head}>
          {label && (
            <span className={styles.label}>
              {label} · {cards.length}
            </span>
          )}
          {explainer && <span className={styles.explainer}>{explainer}</span>}
          {open && (
            <button type="button" className={styles.restack} onClick={() => toggle(false)}>
              Stack them
            </button>
          )}
        </div>
      )}
      <div className={styles.cards}>
        {cards.map((card, i) => (
          <article
            key={card.path}
            className={cn(styles.card, card.standIn && styles.standIn)}
            style={{ "--i": i, "--vt": `${prefix}-card-${i}` } as React.CSSProperties}
            // in the pile only the pile itself is a way in; the cards' links come back when they're spread out
            inert={!open}
          >
            {card.standIn ? (
              <span className={styles.title} title="A made-up title, to fill out the pile">
                {card.title}
              </span>
            ) : (
              <NextLink href={card.path} className={styles.title}>
                {card.title}
              </NextLink>
            )}
            {card.description && <span className={styles.description}>{card.description}</span>}
          </article>
        ))}
        {!open && (
          <button
            type="button"
            className={styles.spread}
            onClick={() => toggle(true)}
            aria-label={`Spread out the ${cards.length} ${label?.toLowerCase() ?? "cards"}`}
          />
        )}
      </div>
    </div>
  );
}
