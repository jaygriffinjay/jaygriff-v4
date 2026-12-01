"use client";

import { useState } from "react";
import { ListIcon } from "lucide-react";
import { useActiveHeading } from "@/hooks/use-active-heading";
import { useJumpAfterClose } from "@/hooks/use-jump-after-close";
import { CapsLabel } from "@/components/typography";
import type { TocEntry } from "@/lib/goatboat";
import { NavPanel } from "./nav-panel";
import { TableOfContents, TocList } from "./table-of-contents";
import styles from "./toc-disclosure.module.css";

/**
 * The contents list. Always open beside the article; below the wide breakpoint a one-line bar opens it in a panel.
 * With `collapseBelow="rail"`, the bar stands in until the width where the notes layout fits the list beside the article.
 * With `buttonOnly`, just the bar, at every width.
 */
export function TocDisclosure({
  title,
  titleId,
  entries,
  buttonOnly,
  collapseBelow = "wide",
}: {
  title: string;
  titleId: string;
  entries: TocEntry[];
  buttonOnly?: boolean;
  collapseBelow?: "wide" | "rail";
}) {
  const rail = collapseBelow === "rail";
  const [open, setOpen] = useState(false);
  const [activeId] = useActiveHeading(
    titleId,
    entries.map((entry) => entry.id),
  );
  const { goTo, onClosed } = useJumpAfterClose(titleId, () => setOpen(false));
  const count = `${entries.length} ${entries.length === 1 ? "section" : "sections"}`;

  const panel = (
    <NavPanel
      open={open}
      onOpenChange={setOpen}
      onOpenChangeComplete={onClosed}
      triggerClassName={buttonOnly ? styles.toggleAlways : rail ? styles.toggleRail : styles.toggle}
      trigger={
        <>
          <ListIcon aria-hidden="true" className={styles.toggleIcon} />
          On this page
        </>
      }
      eyebrow="On this page"
      title={title}
      subtitle={count}
      closeLabel="Close contents"
    >
      <TocList title={title} titleId={titleId} entries={entries} activeId={activeId} goTo={goTo} />
    </NavPanel>
  );

  if (buttonOnly) return panel;

  return (
    <section className={styles.section}>
      <div className={rail ? styles.besideRail : styles.beside}>
        <h2 className={styles.heading}>
          <CapsLabel>On this page</CapsLabel>
        </h2>
        <div className={styles.list}>
          <TableOfContents title={title} titleId={titleId} entries={entries} />
        </div>
      </div>
      {panel}
    </section>
  );
}
