"use client";

import { DotIcon } from "./dot-icon";
import styles from "./title-trigger.module.css";

/**
 * The chevron right after a dotted title, a button that opens what's folded away under it (TitleDisclosure). It points
 * right, and down while that's open. The whole row is its target, title and all. `label` names it for screen readers,
 * and `controls` is the id of what it opens.
 */
export function TitleToggle({
  label,
  open,
  controls,
  onToggle,
}: {
  label: string;
  open: boolean;
  controls: string;
  onToggle: () => void;
}) {
  return (
    <button type="button" className={styles.trigger} aria-expanded={open} aria-controls={controls} onClick={onToggle}>
      <DotIcon name="chevronBold" className={styles.chevron} />
      <span className={styles.srOnly}>{label}</span>
    </button>
  );
}
