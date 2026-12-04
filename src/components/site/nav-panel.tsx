"use client";

import { XIcon } from "lucide-react";
import { CapsLabel, H2, Muted } from "@/components/typography";
import { Panel, PanelClose, PanelContent, PanelTitle, PanelTrigger, usePanelKind } from "./panel";
import styles from "./nav-panel.module.css";

/** A bar that opens a panel for in-page navigation: the project's notes, the page's contents. A drawer on a phone, a modal elsewhere. */
export function NavPanel({
  open,
  onOpenChange,
  onOpenChangeComplete,
  triggerClassName,
  trigger,
  eyebrow,
  title,
  subtitle,
  heading,
  closeLabel,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Runs once the panel has finished opening or closing and released the page. */
  onOpenChangeComplete?: (open: boolean) => void;
  triggerClassName?: string;
  /** What the bar shows. */
  trigger: React.ReactNode;
  /** Small caps line above the title, e.g. "Notes". */
  eyebrow: string;
  title: string;
  subtitle?: string | null;
  /** Shown in place of the title and subtitle; the title is still read out as the panel's name. */
  heading?: React.ReactNode;
  closeLabel: string;
  children: React.ReactNode;
}) {
  return (
    <Panel open={open} onOpenChange={onOpenChange} onOpenChangeComplete={onOpenChangeComplete}>
      <PanelTrigger className={triggerClassName}>{trigger}</PanelTrigger>
      <PanelContent>
        <NavPanelBody eyebrow={eyebrow} title={title} subtitle={subtitle} heading={heading} closeLabel={closeLabel}>
          {children}
        </NavPanelBody>
      </PanelContent>
    </Panel>
  );
}

function NavPanelBody({
  eyebrow,
  title,
  subtitle,
  heading,
  closeLabel,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string | null;
  heading?: React.ReactNode;
  closeLabel: string;
  children: React.ReactNode;
}) {
  const drawer = usePanelKind() === "drawer";
  return (
    <>
      <div className={styles.header} data-drawer={drawer || undefined}>
        <div className={styles.headerText}>
          <CapsLabel>{eyebrow}</CapsLabel>
          {heading ? (
            <>
              <PanelTitle className={styles.srOnly}>{title}</PanelTitle>
              {heading}
            </>
          ) : (
            <>
              <PanelTitle render={<H2 className={styles.title} />}>{title}</PanelTitle>
              {subtitle && <Muted>{subtitle}</Muted>}
            </>
          )}
        </div>
        {/* the drawer's swipe handle closes it */}
        {!drawer && (
          <PanelClose className={styles.close} aria-label={closeLabel}>
            <XIcon aria-hidden="true" />
          </PanelClose>
        )}
      </div>
      {children}
    </>
  );
}
