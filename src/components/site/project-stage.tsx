"use client";

import { InfoIcon } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { STAY_PUT, useSteadyPopover } from "@/hooks/use-steady-popover";
import type { ProjectStage } from "@/lib/goatboat";
import { cn } from "@/lib/utils";
import styles from "./project-stage.module.css";

const stages: { stage: ProjectStage; label: string; hint: string }[] = [
  { stage: "active", label: "Active", hint: "Being worked on" },
  { stage: "complete", label: "Complete", hint: "Done; it does what it set out to do" },
  { stage: "benched", label: "Benched", hint: "Paused; I may come back to it" },
  { stage: "shelved", label: "Shelved", hint: "Put away; no plans to return" },
];

const labelOf = (stage: ProjectStage) => stages.find((s) => s.stage === stage)?.label;

/** A project's stage as a coloured dot, named for screen readers and on hover. */
export function StageDot({ stage, className }: { stage: ProjectStage; className?: string }) {
  return <span role="img" aria-label={labelOf(stage)} title={labelOf(stage)} data-stage={stage} className={cn(styles.dot, className)} />;
}

/** A project's stage spelled out: its dot, its name and what it means. */
export function StageTag({ stage, className }: { stage: ProjectStage; className?: string }) {
  const s = stages.find((x) => x.stage === stage);
  return (
    <span className={cn(styles.tag, className)}>
      <span aria-hidden="true" data-stage={stage} className={styles.dot} />
      <span className={styles.label}>{s?.label}</span>
      <span className={styles.hint}>{s?.hint}</span>
    </span>
  );
}

/** The stages as a sticky row of dotted labels, after the info button that opens what each one means. */
export function StageKey() {
  return (
    <div className={styles.key}>
      <Popover {...useSteadyPopover()}>
        <PopoverTrigger className={styles.keyButton} aria-label="What the project stages mean">
          <InfoIcon aria-hidden="true" />
        </PopoverTrigger>
        <PopoverContent align="start" collisionAvoidance={STAY_PUT} className={styles.keyPopover}>
          <Table>
            <TableBody>
              {stages.map((s) => (
                <TableRow key={s.stage}>
                  <TableCell className={styles.legendLabel}>
                    <span className={styles.dotLabel}>
                      <span aria-hidden="true" data-stage={s.stage} className={styles.dot} />
                      <span className={styles.label}>{s.label}</span>
                    </span>
                  </TableCell>
                  <TableCell className={styles.legendMeaning}>{s.hint}.</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </PopoverContent>
      </Popover>
      <ul className={styles.keyList} aria-hidden="true">
        {stages.map((s) => (
          <li key={s.stage} className={styles.dotLabel}>
            <span data-stage={s.stage} className={styles.dot} />
            <span className={styles.label}>{s.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
