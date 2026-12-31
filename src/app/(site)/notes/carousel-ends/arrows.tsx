"use client";

import { useEffect, useRef, useState } from "react";
import { DotIcon } from "@/components/site/dot-icon";
import { Text } from "@/components/typography";
import { Fade } from "./dots";
import styles from "./arrows.module.css";

/** `real` is the site's own; `before` is what it had */
export type ArrowDesign = "real" | "before" | "tile" | "edge" | "glow" | "margin" | "heading";

const WAYS = [
  { way: "back", label: "Back", name: "Previous cards" },
  { way: "on", label: "More", name: "Next cards" },
] as const;

/** The real related cards, with their arrows drawn in one of the designs. A design's arrows press the real ones, which are
 * hidden, so they step just as those do */
export function ArrowRow({ design, children }: { design: ArrowDesign; children: React.ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ back: false, on: true });

  useEffect(() => {
    const list = stage.current?.querySelector("ul");
    if (!list) return;
    const look = () =>
      setMore({ back: list.scrollLeft > 4, on: list.scrollLeft + list.clientWidth < list.scrollWidth - 4 });
    const observer = new ResizeObserver(look);
    observer.observe(list);
    list.addEventListener("scroll", look, { passive: true });
    return () => {
      observer.disconnect();
      list.removeEventListener("scroll", look);
    };
  }, []);

  const arrows =
    design !== "real" &&
    WAYS.map(({ way, label, name }) => (
      <button
        key={way}
        type="button"
        className={styles.arrow}
        data-way={way}
        data-gone={!more[way] || undefined}
        disabled={!more[way]}
        aria-label={name}
        onClick={() => stage.current?.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)?.click()}
      >
        {design === "tile" && <Fade to={way === "on" ? "left" : "right"} className={styles.dots} />}
        {design === "edge" && <Fade to={way === "on" ? "right" : "left"} className={styles.dots} />}
        {design === "glow" && <Fade to="round" className={styles.dots} />}
        <DotIcon name={design === "tile" || design === "before" ? "chevron" : "chevronBold"} className={styles.chevron} />
      </button>
    ));

  return (
    <div className={styles.row} data-design={design}>
      <div className={styles.top}>
        <Text className={styles.heading}>Related</Text>
        {design === "heading" && arrows}
      </div>
      <div ref={stage} className={styles.stage}>
        {children}
        {design !== "heading" && arrows}
      </div>
    </div>
  );
}
