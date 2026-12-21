"use client";

import { useState } from "react";
import NextLink from "next/link";
import { ArrowRight } from "lucide-react";
import styles from "./workshop.module.css";

/** One shelf of the workshop: what piles up there, how many in all, a line about it, its newest pages and where the rest are. */
export type Shelf = {
  kind: string;
  name: string;
  count: number;
  preface: string;
  pages: { path: string; title: string; date: string }[];
  href: string;
};

/**
 * The workshop: the things that pile up while I work (notes, design tests, samples), kept out of the feed in a box of
 * fixed size beside it. A tab for each, its newest pages in a list that scrolls inside the box, and a link to all of
 * them. However many pile up, the box stays the same size.
 */
export function Workshop({ shelves }: { shelves: Shelf[] }) {
  const [current, setCurrent] = useState(shelves[0]?.kind);
  const shelf = shelves.find((s) => s.kind === current) ?? shelves[0];
  if (!shelf) return null;
  return (
    <section className={styles.box} aria-label="Workshop">
      <div className={styles.header}>
        <span className={styles.heading}>Workshop</span>
        <span className={styles.sub}>what piles up while I work</span>
      </div>
      <div className={styles.tabs} role="tablist">
        {shelves.map((s) => (
          <button
            key={s.kind}
            type="button"
            role="tab"
            aria-selected={s.kind === shelf.kind}
            className={styles.tab}
            data-kind={s.kind}
            onClick={() => setCurrent(s.kind)}
          >
            {s.name}
            <span className={styles.count}>{s.count}</span>
          </button>
        ))}
      </div>
      <p className={styles.preface}>{shelf.preface}</p>
      <ul className={styles.list} role="tabpanel">
        {shelf.pages.map((page) => (
          <li key={page.path} className={styles.page}>
            <NextLink href={page.path} className={styles.title}>
              {page.title}
            </NextLink>
            <span className={styles.date}>{page.date}</span>
          </li>
        ))}
      </ul>
      <NextLink href={shelf.href} className={styles.all}>
        All {shelf.count} {shelf.name.toLowerCase()} <ArrowRight aria-hidden className={styles.arrow} />
      </NextLink>
    </section>
  );
}
