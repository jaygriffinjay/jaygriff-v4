"use client";

import { DotIcon } from "@/components/site/dot-icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { STAY_PUT, useSteadyPopover } from "@/hooks/use-steady-popover";
import { cn } from "@/lib/utils";
import { TOOL_STATUS_META, type ToolStatus } from "./tool-status";
import styles from "./page.module.css";

/** The usage statuses as a row of dotted labels, all one button that opens what each means. The row sticks to the top of the
 * window, so the meanings would follow the reader down the page; they close when the page scrolls instead. */
export function StatusKey() {
  const statuses = Object.keys(TOOL_STATUS_META) as ToolStatus[];

  return (
    <div className={styles.key}>
      <Popover {...useSteadyPopover()}>
        <PopoverTrigger className={styles.keyButton}>
          <span className={styles.srOnly}>What the statuses mean: </span>
          {statuses.map((status) => {
            const { label, markClass } = TOOL_STATUS_META[status];
            return (
              <span key={status} className={styles.dotLabel}>
                <span className={cn(styles.statusMark, markClass)} />
                <span className={styles.statusLabel}>{label}</span>
              </span>
            );
          })}
          <DotIcon name="chevron" className={styles.keyChevron} />
        </PopoverTrigger>
        <PopoverContent sideOffset={12} collisionAvoidance={STAY_PUT} className={styles.keyPopover}>
          <dl className={styles.legendFrame}>
            {statuses.map((status) => {
              const { label, hint, markClass } = TOOL_STATUS_META[status];
              return (
                <div key={status} className={styles.legendRow}>
                  <dt className={styles.dotLabel}>
                    <span className={cn(styles.statusMark, markClass)} />
                    <span className={styles.statusLabel}>{label}</span>
                  </dt>
                  <dd className={styles.legendMeaning}>{hint}.</dd>
                </div>
              );
            })}
          </dl>
        </PopoverContent>
      </Popover>
    </div>
  );
}

