"use client";

import { useEffect, useState } from "react";
import { DotIcon } from "@/components/site/dot-icon";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { TOOL_STATUS_META, type ToolStatus } from "./tool-status";
import styles from "./page.module.css";

// The meanings stay where they opened, under the statuses, instead of moving to keep inside the screen: zoomed in on a
// phone, that has them chasing the part of the page in view. They're placed to fit the page without that
const STAY_PUT = { side: "none", align: "none", fallbackAxisSide: "none" } as const;

/** The usage statuses as a row of dotted labels, all one button that opens what each means. The row sticks to the top of the
 * window, so the meanings would follow the reader down the page; they close when the page scrolls instead. */
export function StatusKey() {
  const statuses = Object.keys(TOOL_STATUS_META) as ToolStatus[];
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    window.addEventListener("scroll", close, { passive: true, once: true });
    return () => window.removeEventListener("scroll", close);
  }, [open]);

  return (
    <div className={styles.key}>
      <Popover
        open={open}
        onOpenChange={(next, { event }) => {
          // a finger dragging outside the legend isn't a press: it's someone moving around the zoomed-in page. (A tap
          // outside comes as a mouse event, and still closes it.)
          if (!next && event.type.startsWith("touch")) return;
          setOpen(next);
        }}
      >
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

