"use client";

import Image from "next/image";
import NextLink from "next/link";
import { useEffect, useRef, useState } from "react";
import { ClampedSummary } from "@/components/site/clamped-summary";
import { CapsLabel } from "@/components/typography";
import { formatDate } from "@/lib/dates";
import type { FeedItem } from "@/lib/goatboat";
import styles from "./demo-cards.module.css";

export type Cue = "plain" | "ellipsis" | "more" | "arrow" | "fade" | "fade-down" | "hover-more" | "footer";

export type DemoPage = Pick<FeedItem, "path" | "title" | "description" | "publishedAt"> & { cover?: FeedItem["cover"] };

/** Settings for the bright ellipsis, each a CSS value handed to ClampedSummary's variables; anything left out keeps the site's own. */
export type Tune = { dot?: string; radius?: string; color?: string; fade?: string; strength?: string; full?: string };

// What each design writes over the end of a cut summary; a design that isn't here draws nothing there
const LABELS: Partial<Record<Cue, string>> = {
  more: "…more",
  arrow: "→",
  fade: "",
  "hover-more": "…more",
};

/** A row of the Related section's cards (a copy of NoteCards, so designs can be tried without touching it), with one design for where a summary is cut off. `label` names the row; `tune` adjusts the bright ellipsis. */
export function DemoCards({ cue, pages, label, tune }: { cue: Cue; pages: DemoPage[]; label?: string; tune?: Tune }) {
  const tuned = tune && {
    "--ellipsis-dot": tune.dot,
    "--ellipsis-radius": tune.radius,
    "--ellipsis-color": tune.color,
    "--ellipsis-fade": tune.fade,
    "--ellipsis-fade-strength": tune.strength,
    "--ellipsis-fade-full": tune.full,
  };

  return (
    <div className={styles.wrap} style={tuned as React.CSSProperties | undefined}>
      {label && (
        <p className={styles.label}>
          <CapsLabel>{label}</CapsLabel>
        </p>
      )}
      <ul className={styles.grid} data-cue={cue}>
        {pages.map((page) => (
          <li key={page.path} className={styles.item}>
            <NextLink href={page.path} className={styles.card}>
              {page.cover && (
                <Image
                  src={page.cover.url}
                  alt=""
                  width={page.cover.width ?? 1280}
                  height={page.cover.height ?? 720}
                  sizes="(min-width: 40rem) 21rem, 50vw"
                  unoptimized={page.cover.url.endsWith(".svg")}
                  className={styles.cover}
                />
              )}
              <span className={styles.title}>{page.title}</span>
              {/* the chosen design is the real thing, which follows the end of the text; the others stay pinned to the corner */}
              {page.description &&
                (cue === "ellipsis" ? (
                  <ClampedSummary text={page.description} />
                ) : (
                  <Summary text={page.description} label={LABELS[cue]} />
                ))}
              <span className={styles.foot}>
                {page.publishedAt && <time dateTime={page.publishedAt}>{formatDate(page.publishedAt)}</time>}
                {cue === "footer" && <span className={styles.open}>Open →</span>}
              </span>
            </NextLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A card's summary, cut to a few lines. Whether it's actually cut can only be measured in the browser, so the cue shows after that. */
function Summary({ text, label }: { text: string; label?: string }) {
  const summary = useRef<HTMLSpanElement>(null);
  const [cut, setCut] = useState(false);

  useEffect(() => {
    const el = summary.current;
    if (!el) return;
    const measure = () => setCut(el.scrollHeight > el.clientHeight + 1);
    measure();
    // A late font can rewrap the text without changing the box's size
    document.fonts.ready.then(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <span className={styles.box} data-cut={cut || undefined}>
      <span ref={summary} className={styles.summary}>
        {text}
      </span>
      {cut && label !== undefined && (
        <span aria-hidden="true" className={styles.cue}>
          {label}
        </span>
      )}
    </span>
  );
}
