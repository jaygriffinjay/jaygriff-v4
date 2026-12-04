"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { Muted } from "@/components/typography";
import { moreHomeFeed } from "./home-feed-actions";
import styles from "./home-feed-more.module.css";

/**
 * The rest of the homepage feed, after the first batch the page renders. Each batch is fetched and rendered on the
 * server on its own and added below, so nothing already shown is fetched again. The next one is asked for while the
 * end is still two screens away.
 */
export function HomeFeedMore({ start }: { start: number | null }) {
  const [batches, setBatches] = useState<ReactNode[]>([]);
  const [next, setNext] = useState(start);
  const [pending, startTransition] = useTransition();
  const sentinel = useRef<HTMLDivElement>(null);

  // A fresh observer after each batch reports straight away if the end is still close, so a short batch chains on
  useEffect(() => {
    const target = sentinel.current;
    if (next === null || pending || !target) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        startTransition(async () => {
          const batch = await moreHomeFeed(next).catch(() => null);
          if (!batch) return;
          // Updates after an await leave the transition; outside one, a suspending batch blanks the feed and the page jumps
          startTransition(() => {
            if (batch.node) setBatches((shown) => [...shown, batch.node]);
            setNext(batch.next);
          });
        });
      },
      { rootMargin: "0px 0px 200% 0px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [next, pending]);

  return (
    <>
      {batches.map((batch, i) => (
        <div key={i} className={styles.batch}>
          {batch}
        </div>
      ))}
      {next === null ? (
        <Muted className={styles.end}>You've reached the end of everything.</Muted>
      ) : (
        <div
          ref={sentinel}
          className={pending ? styles.loading : styles.sentinel}
          role={pending ? "status" : undefined}
          aria-label={pending ? "Loading more" : undefined}
        >
          {pending && <span aria-hidden="true" className={styles.spinner} />}
        </div>
      )}
    </>
  );
}
