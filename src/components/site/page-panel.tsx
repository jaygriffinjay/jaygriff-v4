"use client";

import { H2 } from "@/components/typography";
import { NAME_DOTS } from "@/lib/name-dots";
import { DotIcon } from "./dot-icon";
import { Panel, PanelClose, PanelContent, PanelTitle, usePanelKind } from "./panel";
import { ParticleTitle } from "./particle-title";
import { PlusTrigger } from "./plus-trigger";
import styles from "./page-panel.module.css";

/**
 * What a main section's page is, opened from the plus beside its title: the title and whatever it's given (the page's
 * description, for now), in the bio card's dot matrix look (BioPanel). A modal, or a drawer on a phone.
 */
export function PagePanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Panel>
      <PlusTrigger label={`About this page: ${title}`} />
      <PanelContent shape="window">
        <Card title={title}>{children}</Card>
      </PanelContent>
    </Panel>
  );
}

/** What's in the panel, in its dotted outline */
function Card({ title, children }: { title: string; children: React.ReactNode }) {
  const drawer = usePanelKind() === "drawer";
  return (
    <div className={styles.frame}>
      <PanelTitle render={<H2 className={styles.title} />}>
        <span className={styles.srOnly}>{title}</span>
        <ParticleTitle text={title} grid={NAME_DOTS} />
      </PanelTitle>
      {/* the drawer's swipe handle closes it */}
      {!drawer && (
        <PanelClose className={styles.close} aria-label="Close">
          <DotIcon name="close" />
        </PanelClose>
      )}
      <div className={styles.body}>{children}</div>
    </div>
  );
}
