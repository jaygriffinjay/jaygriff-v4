"use client";

import { DotIcon } from "./dot-icon";
import { PanelTrigger } from "./panel";
import styles from "./title-trigger.module.css";

/**
 * The chevron right after a dotted title, a button that opens the Panel it's in: my bio on the home page (BioPanel). It
 * points down, and up while the panel is open. The whole row is its target, title and all. `label` names it for
 * screen readers.
 */
export function TitleTrigger({ label }: { label: string }) {
  return (
    <PanelTrigger className={styles.trigger}>
      <DotIcon name="chevronBold" className={styles.chevron} />
      <span className={styles.srOnly}>{label}</span>
    </PanelTrigger>
  );
}

/**
 * The same chevron for something that opens in place under the title (TitleDisclosure). `controls` is the id of what it
 * opens.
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
