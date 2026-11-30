"use client";

import { useState } from "react";
import NextLink from "next/link";
import { Ellipsis, ExternalLink, House, LayoutGrid, Maximize2, Minimize2, RotateCcw, X, type LucideIcon } from "lucide-react";
import { Panel, PanelClose, PanelContent, PanelDescription, PanelTitle, PanelTrigger } from "@/components/site/panel";
import { useMedia } from "@/lib/device";
import { cn } from "@/lib/utils";
import styles from "./artifact-dock.module.css";

type InfoLink = { key: string; label: string; icon: LucideIcon; href: string };

/**
 * The bar that goes everywhere with an artifact, on its page and fullscreen: centred under it, as wide as what's on it,
 * sticky to the bottom of the window while any of the artifact is on screen. The name (left to the ellipsis on a phone),
 * the controls that act on the artifact, and an ellipsis for what tells about it.
 */
export function ArtifactDock({
  title,
  description,
  aboutHref,
  expanded,
  onToggle,
  onRestart,
  className,
}: {
  title: string;
  description?: string | null;
  /** The artifact's own page, for About; left out when that's the page you're on */
  aboutHref?: string;
  expanded: boolean;
  onToggle: () => void;
  onRestart: () => void;
  className?: string;
}) {
  const links: InfoLink[] = [
    ...(aboutHref ? [{ key: "about", label: "About", icon: ExternalLink, href: aboutHref }] : []),
    { key: "more", label: "More artifacts", icon: LayoutGrid, href: "/artifacts" },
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
 * The ellipsis and what it opens, chosen by device: with a mouse, a card that opens on hover or keyboard focus, just
 * above the dock; on a touch screen, which can't hover, a Panel (a drawer on a phone, a modal on a tablet).
 */
function Info({ title, description, links }: { title: string; description?: string | null; links: InfoLink[] }) {
  const touch = useMedia("touch");
  const [open, setOpen] = useState(false);

  if (touch) {
    return (
      <Panel open={open} onOpenChange={setOpen}>
        <PanelTrigger className={styles.button} aria-label="About this artifact">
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

  return (
    <div
      className={styles.info}
      data-open={open ? "" : undefined}
      onPointerLeave={(event) => event.pointerType === "mouse" && setOpen(false)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      // Escape closes an opened card first; the artifact's own Escape (minimize) waits while it's open, so the next press minimizes
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) setOpen(false);
      }}
    >
      <button
        type="button"
        className={styles.button}
        aria-label="About this artifact"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Ellipsis aria-hidden="true" />
      </button>
      <div className={styles.flyout}>
        <div className={styles.flyoutCard}>
          <strong>{title}</strong>
          {description && <p>{description}</p>}
          {links.map((link) => (
            <NextLink key={link.key} href={link.href} className={styles.flyoutItem}>
              <link.icon aria-hidden="true" />
              {link.label}
            </NextLink>
          ))}
        </div>
      </div>
    </div>
  );
}
