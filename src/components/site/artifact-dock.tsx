"use client";

import { useState } from "react";
import NextLink from "next/link";
import { Popover } from "@base-ui/react/popover";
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
 * The ellipsis and what it opens, on a click or tap, chosen by device: with a mouse, a card just above the dock that
 * opens to the right of the ellipsis, or to its left when the window has no room on the right; on a touch screen, a
 * Panel (a drawer on a phone, a modal on a tablet).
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

  // Escape and a click outside close it (Base UI); while it's open its button says so (aria-expanded), which the artifact's own Escape waits for, so a second Escape minimizes
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger className={styles.button} aria-label="About this artifact">
        <Ellipsis aria-hidden="true" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          className={styles.positioner}
          side="top"
          align="start"
          sideOffset={8}
          // flip to the left (align end) only when the window has no room on the right, and below the dock only when there's none above
          collisionAvoidance={{ side: "flip", align: "flip", fallbackAxisSide: "end" }}
        >
          <Popover.Popup className={styles.card}>
            <Popover.Title className={styles.cardTitle}>{title}</Popover.Title>
            {description && <Popover.Description className={styles.cardText}>{description}</Popover.Description>}
            {links.map((link) => (
              <NextLink key={link.key} href={link.href} className={styles.cardItem}>
                <link.icon aria-hidden="true" />
                {link.label}
              </NextLink>
            ))}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
