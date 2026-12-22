"use client";

import { DotIcon } from "./dot-icon";
import { PanelTrigger } from "./panel";
import styles from "./title-trigger.module.css";

/**
 * The chevron right after a dotted title, a button that opens the Panel it's in: my bio on the home page
 * (BioPanel), what a main section is on its page (PagePanel). The whole row is its target, title and all. `label` names
 * it for screen readers.
 */
export function TitleTrigger({ label }: { label: string }) {
  return (
    <PanelTrigger className={styles.trigger}>
      <DotIcon name="chevronBold" />
      <span className={styles.srOnly}>{label}</span>
    </PanelTrigger>
  );
}
