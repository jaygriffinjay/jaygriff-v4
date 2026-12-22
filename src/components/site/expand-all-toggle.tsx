"use client";

import { ChevronsDownUpIcon, ChevronsUpDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { DotIcon } from "./dot-icon";
import styles from "./expand-all-toggle.module.css";

/** Opens everything, or closes everything if anything is open. Muted text and an icon, no box. */
export function ExpandAllToggle({
  anyOpen,
  onToggle,
  dots = false,
  className,
}: {
  anyOpen: boolean;
  onToggle: () => void;
  /** The icon drawn in blue dots, beside a dotted heading */
  dots?: boolean;
  className?: string;
}) {
  const Icon = anyOpen ? ChevronsDownUpIcon : ChevronsUpDownIcon;
  return (
    <button type="button" className={cn(styles.toggle, className)} onClick={onToggle}>
      {dots ? (
        <DotIcon name={anyOpen ? "collapse" : "expand"} className={styles.dots} />
      ) : (
        <Icon aria-hidden="true" className={styles.icon} />
      )}
      {anyOpen ? "Collapse all" : "Expand all"}
    </button>
  );
}
