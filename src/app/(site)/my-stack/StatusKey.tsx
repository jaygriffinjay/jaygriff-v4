"use client";

import { useEffect, useState } from "react";
import { InfoIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { TOOL_STATUS_META, type ToolStatus } from "./tool-status";
import styles from "./page.module.css";

/** The "Status" button that opens the full legend of usage statuses. The button sticks to the top of the window, so the
 * legend would follow the reader down the page; it closes when the page scrolls instead. */
function StatusLegend() {
  const statuses = Object.keys(TOOL_STATUS_META) as ToolStatus[];
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    window.addEventListener("scroll", close, { passive: true, once: true });
    return () => window.removeEventListener("scroll", close);
  }, [open]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className={styles.keyButton} aria-label="Status: what each one means">
        <InfoIcon aria-hidden="true" />
        <span className={styles.keyWord}>Status</span>
      </PopoverTrigger>
      <PopoverContent align="start" className={styles.keyPopover}>
          <Table>
            <TableBody>
              {statuses.map((status) => {
                const { label, hint, markClass } = TOOL_STATUS_META[status];
                return (
                  <TableRow key={status}>
                    <TableCell className={styles.legendLabel}>
                      <span className={styles.dotLabel}>
                        <span className={cn(styles.statusMark, markClass)} />
                        <span className={styles.statusLabel}>{label}</span>
                      </span>
                    </TableCell>
                    <TableCell className={styles.legendMeaning}>{hint}.</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
      </PopoverContent>
    </Popover>
  );
}

/** The info button that opens the full legend, then the usage statuses as a centred row of dotted labels. */
export function StatusKey() {
  const statuses = Object.keys(TOOL_STATUS_META) as ToolStatus[];
  return (
    <div className={styles.key}>
      <StatusLegend />
      <ul className={styles.keyList} aria-hidden="true">
        {statuses.map((status) => {
          const { label, markClass } = TOOL_STATUS_META[status];
          return (
            <li key={status} className={styles.dotLabel}>
              <span className={cn(styles.statusMark, markClass)} />
              <span className={styles.statusLabel}>{label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
