"use client";

import { H2 } from "@/components/typography";
import { NAME_DOTS } from "@/lib/name-dots";
import { DotIcon } from "./dot-icon";
import { Panel, PanelClose, PanelContent, PanelTitle } from "./panel";
import { ParticleTitle } from "./particle-title";
import { TitleTrigger } from "./title-trigger";
import styles from "./page-panel.module.css";

/**
 * What a main section's page is, opened from the chevron beside its title: the title and whatever it's given (the
 * page's description, for now), in the bio card's dot matrix look (BioPanel). A modal, on a phone too.
 */
export function PagePanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Panel modal>
      <TitleTrigger label={`About this page: ${title}`} />
      <PanelContent shape="window">
        <Card title={title}>{children}</Card>
      </PanelContent>
    </Panel>
  );
}

/** What's in the panel, in its dotted outline */
function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className={styles.frame}>
      <PanelTitle render={<H2 className={styles.title} />}>
        <span className={styles.srOnly}>{title}</span>
        <ParticleTitle text={title} grid={NAME_DOTS} />
      </PanelTitle>
      <PanelClose className={styles.close} aria-label="Close">
        <DotIcon name="close" />
      </PanelClose>
      <div className={styles.body}>{children}</div>
    </div>
  );
}
