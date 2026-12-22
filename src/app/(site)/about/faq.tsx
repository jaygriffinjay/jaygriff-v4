"use client";

import { useState } from "react";
import { H2 } from "@/components/typography";
import { ExpandAllToggle } from "@/components/site/expand-all-toggle";
import { ParticleTitle } from "@/components/site/particle-title";
import { QuestionList, type Question } from "@/components/site/question-list";
import { HEADING_DOTS } from "@/lib/name-dots";
import styles from "./faq.module.css";

/** The About page's questions, under a heading in dots; a button beside it opens every answer, or closes them all if any are open. */
export function Faq({ heading, items }: { heading: string; items: Question[] }) {
  const [open, setOpen] = useState<string[]>([]);
  const anyOpen = open.length > 0;

  return (
    <section className={styles.section}>
      <div className={styles.headingRow}>
        {/* the heading keeps its words as text for screen readers; the dots are only their picture */}
        <H2 className={styles.heading}>
          <span className={styles.srOnly}>{heading}</span>
          <ParticleTitle text={heading} grid={HEADING_DOTS} />
        </H2>
        <ExpandAllToggle
          dots
          anyOpen={anyOpen}
          onToggle={() => setOpen(anyOpen ? [] : items.map((item) => item.question))}
        />
      </div>
      <QuestionList items={items} open={open} onOpenChange={setOpen} />
    </section>
  );
}
