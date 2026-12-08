"use client";

import styles from "./spotlight.module.css";

/**
 * Follows the pointer over anything inside it marked `data-spotlight`, writing where it is on that element to its CSS
 * variables --mx and --my (px from its top left), for the element's own module to draw a light there. No state, so no
 * re-renders. It lays out nothing of its own, so it can wrap a grid or a list without changing it.
 */
export function Spotlight({ children }: { children: React.ReactNode }) {
  const track = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-spotlight]");
    if (!el || !e.currentTarget.contains(el)) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(1)}px`);
    el.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(1)}px`);
  };

  return (
    <div className={styles.wrap} onPointerMove={track}>
      {children}
    </div>
  );
}
