"use client";

import { useState } from "react";
import { H2 } from "@/components/typography";
import { ExpandAllToggle } from "@/components/site/expand-all-toggle";
import { QuestionList, type Question } from "@/components/site/question-list";
import styles from "./faq.module.css";

/** The About page's questions, under a heading in dots; a button beside it opens every answer, or closes them all if any are open. */
export function Faq({ heading, items }: { heading: string; items: Question[] }) {
  const [open, setOpen] = useState<string[]>([]);
  const anyOpen = open.length > 0;

  return (
    <section className={styles.section}>
      <div className={styles.headingRow}>
        <H2 className={styles.heading}>{heading}</H2>
        <ExpandAllToggle
          anyOpen={anyOpen}
          onToggle={() => setOpen(anyOpen ? [] : items.map((item) => item.question))}
        />
      </div>
      <QuestionList items={items} open={open} onOpenChange={setOpen} />
    </section>
  );
}
