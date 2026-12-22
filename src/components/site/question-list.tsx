"use client";

import { Accordion } from "@base-ui/react/accordion";
import { Lead } from "@/components/typography";
import { cn } from "@/lib/utils";
import { DotIcon } from "./dot-icon";
import styles from "./question-list.module.css";

export type Question = { question: string; answer: React.ReactNode };

/** Questions as rows in one dotted box, the dot matrix look, as My stack's tools are; tapping one reveals its answer
 * underneath. */
export function QuestionList({
  items,
  open,
  onOpenChange,
  className,
}: {
  items: Question[];
  /** Which questions are open, by question text; leave out to let the list manage itself. */
  open?: string[];
  onOpenChange?: (open: string[]) => void;
  className?: string;
}) {
  return (
    <Accordion.Root
      multiple
      value={open}
      onValueChange={onOpenChange}
      // Closed answers stay in the server HTML for crawlers, and find-in-page opens them
      hiddenUntilFound
      className={cn(styles.list, className)}
    >
      {items.map(({ question, answer }) => (
        <Accordion.Item key={question} value={question} className={styles.item}>
          <Accordion.Header className={styles.header}>
            <Accordion.Trigger className={styles.trigger}>
              <span className={styles.question}>{question}</span>
              <DotIcon name="chevron" className={styles.chevron} />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel className={styles.panel}>
            <Lead className={styles.answer}>{answer}</Lead>
          </Accordion.Panel>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
