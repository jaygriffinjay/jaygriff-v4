"use client";

import { useState } from "react";
import { H2 } from "@/components/typography";
import { ExpandAllToggle } from "@/components/site/expand-all-toggle";
import { ToolCard } from "./ToolCard";
import type { Tool } from "./tools";
import styles from "./page.module.css";

type Section = { id: string; label: string; tools: Tool[] };

/** The sections shared out between two columns, each in turn to the shorter one, by how many tools it has (its heading
 * and the space around it count as about one). Each keeps its place in the whole list, for when they're in one column. */
function inColumns(sections: Section[]) {
  const columns: { height: number; sections: (Section & { place: number })[] }[] = [
    { height: 0, sections: [] },
    { height: 0, sections: [] },
  ];
  sections.forEach((section, place) => {
    const column = columns[1].height < columns[0].height ? columns[1] : columns[0];
    column.sections.push({ ...section, place });
    column.height += section.tools.length + 1;
  });
  return columns.map((column) => column.sections);
}

/** Every category's tools under its heading, in two columns where there's room; the button above them opens every note,
 * or closes them all if any are open. */
export function ToolSections({ sections }: { sections: Section[] }) {
  const [open, setOpen] = useState<string[]>([]);
  const anyOpen = open.length > 0;
  const withNotes = sections.flatMap((s) => s.tools.filter((t) => t.note).map((t) => t.title));
  const toggle = (title: string) =>
    setOpen(open.includes(title) ? open.filter((t) => t !== title) : [...open, title]);

  return (
    <div>
      <div className={styles.controls}>
        <ExpandAllToggle anyOpen={anyOpen} onToggle={() => setOpen(anyOpen ? [] : withNotes)} />
      </div>
      <div className={styles.columns}>
        {inColumns(sections).map((column, index) => (
          <div key={index} className={styles.column}>
            {column.map((section) => (
              <section
                key={section.id}
                className={styles.section}
                style={{ "--place": section.place } as React.CSSProperties}
              >
                <H2 className={styles.sectionHeading}>{section.label}</H2>
                <div className={styles.toolList}>
                  {section.tools.map((tool) => (
                    <ToolCard
                      key={tool.title}
                      {...tool}
                      open={open.includes(tool.title)}
                      onToggle={() => toggle(tool.title)}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
