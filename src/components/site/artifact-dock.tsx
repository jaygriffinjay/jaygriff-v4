"use client";

import { useState } from "react";
import NextLink from "next/link";
import { Ellipsis, ExternalLink, House, LayoutGrid, Maximize2, Minimize2, RotateCcw, X, type LucideIcon } from "lucide-react";
import { Panel, PanelClose, PanelContent, PanelDescription, PanelTitle, PanelTrigger } from "@/components/site/panel";
import { cn } from "@/lib/utils";
import styles from "./artifact-dock.module.css";

type InfoLink = { key: string; label: string; icon: LucideIcon; href: string };
/** A link the ellipsis offers to more of the same, e.g. all artifacts. */
export type DockLink = { label: string; href: string };

/**
 * The bar that goes everywhere with an artifact, on its page and fullscreen: centred under it, as wide as what's on it.
 * The name (left to the ellipsis on a phone), the controls that act on the artifact, and an ellipsis for what tells
 * about it.
 */
export function ArtifactDock({
  title,
  description,
  aboutHref,
  more = { label: "More artifacts", href: "/artifacts" },
  expanded,
  onToggle,
  onRestart,
  className,
}: {
  title: string;
  description?: string | null;
  /** The artifact's own page, for About; left out when that's the page you're on */
  aboutHref?: string;
  /** Where to find more of the same; all artifacts unless given */
  more?: DockLink;
  expanded: boolean;
  onToggle: () => void;
  onRestart: () => void;
  className?: string;
}) {
  const links: InfoLink[] = [
    ...(aboutHref ? [{ key: "about", label: "About", icon: ExternalLink, href: aboutHref }] : []),
    { key: "more", label: more.label, icon: LayoutGrid, href: more.href },
    { key: "home", label: "Homepage", icon: House, href: "/" },
  ];

  return (
    <div className={cn(styles.dock, className)}>
      <span className={cn(styles.name, styles.handheldHidden)}>{title}</span>
      <span className={cn(styles.divider, styles.handheldHidden)} aria-hidden="true" />
      <button type="button" className={styles.button} aria-label="Restart" title="Restart" onClick={onRestart}>
        <RotateCcw aria-hidden="true" />
      </button>
      <button
        type="button"
        className={styles.button}
        aria-label={expanded ? "Minimize" : "Fullscreen"}
        title={expanded ? "Minimize" : "Fullscreen"}
        onClick={onToggle}
      >
        {expanded ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}
      </button>
      <span className={styles.divider} aria-hidden="true" />
      <Info title={title} description={description} links={links} />
    </div>
  );
}

/**
 * The ellipsis and what it opens on a click or tap: a Panel, so a drawer on a phone and a modal everywhere else,
 * desktop included. Escape closes it first; the artifact's own Escape (minimize) waits while its button says it's open
 * (aria-expanded), so a second Escape minimizes.
 */
function Info({ title, description, links }: { title: string; description?: string | null; links: InfoLink[] }) {
  const [open, setOpen] = useState(false);
  return (
    <Panel open={open} onOpenChange={setOpen}>
      <PanelTrigger className={styles.button} aria-label={`About ${title}`}>
        <Ellipsis aria-hidden="true" />
      </PanelTrigger>
      <PanelContent>
        <div className={styles.panelHeader}>
          <PanelTitle className={styles.panelTitle}>{title}</PanelTitle>
          <PanelClose className={styles.panelClose} aria-label="Close">
            <X aria-hidden="true" />
          </PanelClose>
        </div>
        {description && <PanelDescription className={styles.panelText}>{description}</PanelDescription>}
        <div className={styles.panelItems}>
          {links.map((link) => (
            <NextLink key={link.key} href={link.href} className={styles.panelItem}>
              <link.icon aria-hidden="true" />
              {link.label}
            </NextLink>
          ))}
        </div>
      </PanelContent>
    </Panel>
  );
}
