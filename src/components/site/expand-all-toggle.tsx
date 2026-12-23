"use client";

import { cn } from "@/lib/utils";
import { DotIcon } from "./dot-icon";
import styles from "./expand-all-toggle.module.css";

/** Opens everything, or closes everything if anything is open. Muted text and an icon in blue dots, no box. */
export function ExpandAllToggle({
  anyOpen,
  onToggle,
  className,
}: {
  anyOpen: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <button type="button" className={cn(styles.toggle, className)} onClick={onToggle}>
      {anyOpen ? "Collapse all" : "Expand all"}
      <DotIcon name={anyOpen ? "collapse" : "expand"} className={styles.icon} />
    </button>
  );
}
