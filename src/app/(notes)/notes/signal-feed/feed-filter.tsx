"use client";

import { useState } from "react";
import styles from "./feed-filter.module.css";

/** One filter: the kind it shows, or everything, and its name. */
export type Filter = { kind: string; name: string };

/**
 * A row of filters over the feed: All, then one per kind. Choosing one hides every entry of another kind (each entry
 * marks its own with data-kind) and any day left with none, with no reload. It sits in the URL nowhere: a mock.
 */
export function FeedFilter({ filters, children }: { filters: Filter[]; children: React.ReactNode }) {
  const [current, setCurrent] = useState("all");
  return (
    <div className={styles.feed} data-filter={current}>
      <div className={styles.row} role="group" aria-label="Show">
        {[{ kind: "all", name: "All" }, ...filters].map((filter) => (
          <button
            key={filter.kind}
            type="button"
            className={styles.filter}
            aria-pressed={current === filter.kind}
            onClick={() => setCurrent(filter.kind)}
          >
            {filter.name}
          </button>
        ))}
      </div>
      {children}
    </div>
  );
}
