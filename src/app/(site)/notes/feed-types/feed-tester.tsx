"use client";

import { useState } from "react";
import { DotIcon, type DotIconName } from "@/components/site/dot-icon";
import { H2, Text } from "@/components/typography";
import styles from "./feed-tester.module.css";

/** A kind of thing the feed holds: its name on an entry, its name on the filter, and its icon */
export const KINDS = {
  thought: { one: "Thought", many: "Thoughts", icon: "pen" },
  mini: { one: "Short article", many: "Short articles", icon: "list" },
  article: { one: "Article", many: "Articles", icon: "resume" },
  note: { one: "From the notes", many: "Notes", icon: "folder" },
  release: { one: "Shipped", many: "Releases", icon: "tag" },
  game: { one: "New games", many: "Games", icon: "gamepad" },
  image: { one: "Picture", many: "Pictures", icon: "image" },
  gallery: { one: "Pictures", many: "Galleries", icon: "images" },
  link: { one: "Link", many: "Links", icon: "boxArrow" },
  quote: { one: "Quote", many: "Quotes", icon: "quote" },
  social: { one: "Said elsewhere", many: "Social", icon: "speech" },
} satisfies Record<string, { one: string; many: string; icon: DotIconName }>;

export type Kind = keyof typeof KINDS;

const NEEDS_LABEL = new Set<Kind>(["release", "social"]);

/** One entry: what kind it is, the day it's from, and what it shows under its label */
export type Entry = { id: string; kind: Kind; day: string; children: React.ReactNode };

const LOOKS = [
  { id: "thread", name: "Thread" },
  { id: "boxes", name: "Boxes" },
  { id: "plain", name: "Plain" },
];

/** The feed, with the switches to test it: three looks, and each kind on its own */
export function FeedTester({ entries }: { entries: Entry[] }) {
  const [look, setLook] = useState("thread");
  const [only, setOnly] = useState<Kind | null>(null);
  // Off, only the kinds you couldn't tell by looking say what they are
  const [labels, setLabels] = useState(false);
  const shown = entries.filter(({ kind }) => !only || kind === only);
  const days = [...new Set(shown.map(({ day }) => day))];

  return (
    <div className={styles.tester}>
      <div className={styles.controls}>
        <div className={styles.row} role="group" aria-label="Look">
          {LOOKS.map(({ id, name }) => (
            <button key={id} type="button" className={styles.pick} aria-pressed={look === id} onClick={() => setLook(id)}>
              {name}
            </button>
          ))}
          <button type="button" className={styles.pick} aria-pressed={labels} onClick={() => setLabels(!labels)}>
            Label everything
          </button>
        </div>
        <div className={styles.row} role="group" aria-label="Kinds">
          <button type="button" className={styles.pick} aria-pressed={!only} onClick={() => setOnly(null)}>
            Everything
          </button>
          {(Object.keys(KINDS) as Kind[]).map((kind) => (
            <button
              key={kind}
              type="button"
              className={styles.pick}
              aria-pressed={only === kind}
              onClick={() => setOnly(only === kind ? null : kind)}
            >
              {KINDS[kind].many}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.feed} data-look={look}>
        {days.map((day) => (
          <section key={day} className={styles.day}>
            <H2 className={styles.date}>{day}</H2>
            {shown
              .filter((entry) => entry.day === day)
              .map(({ id, kind, children }) => (
                <article key={id} className={styles.entry}>
                  <span className={styles.icon}>
                    <DotIcon name={KINDS[kind].icon} />
                  </span>
                  <div className={styles.body}>
                    {(labels || NEEDS_LABEL.has(kind)) && <Text className={styles.kind}>{KINDS[kind].one}</Text>}
                    {children}
                  </div>
                </article>
              ))}
          </section>
        ))}
      </div>
    </div>
  );
}
