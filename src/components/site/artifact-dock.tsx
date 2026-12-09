"use client";

import { useId, useState } from "react";
import NextLink from "next/link";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { Ellipsis, Maximize2, Minimize2, RotateCcw, X } from "lucide-react";
import { Panel, PanelClose, PanelContent, PanelDescription, PanelTitle, PanelTrigger, usePanelKind } from "@/components/site/panel";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import styles from "./artifact-dock.module.css";


/** Where along the top a phone's pull-down dock sits. */
export type DockAlign = "left" | "center" | "right";
/** How a phone's pull-down dock sits: where along the top, whether it's shrunk to its ellipsis alone, and otherwise
 * which of its controls it shows (one left off is in the ellipsis's drawer instead). */
export type Placement = { align: DockAlign; compact: boolean; minimize: boolean; restart: boolean };

const aligns: { value: DockAlign; label: string }[] = [
  { value: "left", label: "Controls on the left" },
  { value: "center", label: "Controls in the middle" },
  { value: "right", label: "Controls on the right" },
];

/**
 * The bar that goes everywhere with an artifact, on its page and fullscreen: centred under it, as wide as what's on it.
 * The name (left to the ellipsis on a phone), the controls that act on the artifact, and an ellipsis for what tells
 * about it. Given a placement (a phone, fullscreen), the ellipsis also offers where along the top the dock sits and
 * whether it's compact: only the ellipsis, with the controls moved into its drawer.
 */
export function ArtifactDock({
  title,
  description,
  aboutHref,
  expanded,
  onToggle,
  onRestart,
  placement,
  onPlacementChange,
  onPointerDown,
  onPointerUp,
  className,
}: {
  title: string;
  description?: string | null;
  /** The artifact's own page, for About; left out when that's the page you're on */
  aboutHref?: string;
  expanded: boolean;
  onToggle: () => void;
  onRestart: () => void;
  /** Where a fullscreen's pull-down dock on a phone sits (fullscreen.tsx); left out everywhere else. */
  placement?: Placement;
  onPlacementChange?: (placement: Placement) => void;
  /** Touches on the dock, for a fullscreen's pull-down dock on a phone to hear (fullscreen.tsx). */
  onPointerDown?: React.PointerEventHandler;
  onPointerUp?: React.PointerEventHandler;
  className?: string;
}) {
  // Which controls are on the dock; without a placement (not a phone's pull-down dock), all of them
  const compact = placement?.compact ?? false;
  const showMinimize = !compact && (placement?.minimize ?? true);
  const showRestart = !compact && (placement?.restart ?? true);

  return (
    <div className={cn(styles.dock, className)} onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
      {!compact && (
        <>
          <span className={cn(styles.name, styles.handheldHidden)}>{title}</span>
          <span className={cn(styles.divider, styles.handheldHidden)} aria-hidden="true" />
        </>
      )}
      {showMinimize && (
        <button
          type="button"
          className={styles.button}
          aria-label={expanded ? "Minimize" : "Fullscreen"}
          title={expanded ? "Minimize" : "Fullscreen"}
          onClick={onToggle}
        >
          {expanded ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}
        </button>
      )}
      {showRestart && (
        <button type="button" className={styles.button} aria-label="Restart" title="Restart" onClick={onRestart}>
          <RotateCcw aria-hidden="true" />
        </button>
      )}
      {(showMinimize || showRestart) && <span className={styles.divider} aria-hidden="true" />}
      <Info
        title={title}
        description={description}
        aboutHref={aboutHref}
        controls={{ minimize: showMinimize ? undefined : onToggle, restart: showRestart ? undefined : onRestart }}
        placement={placement}
        onPlacementChange={onPlacementChange}
      />
    </div>
  );
}

/**
 * The ellipsis and what it opens on a click or tap: a Panel, so a drawer on a phone and a modal everywhere else,
 * desktop included. Escape closes it first; the artifact's own Escape (minimize) waits while its button says it's open
 * (aria-expanded), so a second Escape minimizes. The controls left off the dock (all of them when it's compact) lead
 * it; with a placement, it ends with a row of pictures of a phone, one per place along the top the dock can sit, a
 * switch that shrinks the dock to the ellipsis alone, and one for each control on a full dock. The pictures draw the
 * dock as it is, full or compact.
 */
function Info({
  title,
  description,
  aboutHref,
  controls,
  placement,
  onPlacementChange,
}: {
  title: string;
  description?: string | null;
  aboutHref?: string;
  /** The controls left off the dock, offered here instead. */
  controls: { minimize?: () => void; restart?: () => void };
  placement?: Placement;
  onPlacementChange?: (placement: Placement) => void;
}) {
  const [open, setOpen] = useState(false);
  // A control acts on the artifact, so the drawer gets out of the way first
  const act = (fn: () => void) => () => {
    setOpen(false);
    fn();
  };
  return (
    <Panel open={open} onOpenChange={setOpen}>
      <PanelTrigger className={styles.button} aria-label={`About ${title}`}>
        <Ellipsis aria-hidden="true" />
      </PanelTrigger>
      <PanelContent>
        <div className={styles.panelHeader}>
          {/* The name, a link to the artifact's own page (plain on that page itself) */}
          <PanelTitle className={styles.panelTitle}>
            {aboutHref ? (
              <NextLink href={aboutHref} className={styles.panelTitleLink}>
                {title}
              </NextLink>
            ) : (
              title
            )}
          </PanelTitle>
          <ModalClose />
        </div>
        {description && <PanelDescription className={styles.panelText}>{description}</PanelDescription>}
        {(controls.minimize || controls.restart) && (
          // The controls left off the dock, as a dock of their own in the drawer: the same bar and buttons, centred,
          // without the ellipsis
          <div className={styles.dock}>
            {controls.minimize && (
              <button type="button" className={styles.button} aria-label="Minimize" title="Minimize" onClick={act(controls.minimize)}>
                <Minimize2 aria-hidden="true" />
              </button>
            )}
            {controls.restart && (
              <button type="button" className={styles.button} aria-label="Restart" title="Restart" onClick={act(controls.restart)}>
                <RotateCcw aria-hidden="true" />
              </button>
            )}
          </div>
        )}
        {placement && onPlacementChange && (
          <div className={styles.placements}>
            <ToggleGroup
              className={styles.aligns}
              aria-label="Where the controls sit"
              value={[placement.align]}
              // Pressing the one already chosen would leave none; it stays chosen
              onValueChange={(value) => value[0] && onPlacementChange({ ...placement, align: value[0] as DockAlign })}
            >
              {aligns.map((option) => (
                <Toggle key={option.value} value={option.value} className={styles.align} aria-label={option.label} title={option.label}>
                  <PhoneIcon align={option.value} compact={placement.compact} />
                </Toggle>
              ))}
            </ToggleGroup>
            <SwitchRow label="Tiny Menu" checked={placement.compact} onChange={(compact) => onPlacementChange({ ...placement, compact })} />
            {/* Which controls a full dock shows; nothing to choose while it's tiny, so they wait greyed, keeping their choice */}
            <SwitchRow
              label="Minimize button"
              checked={placement.minimize}
              disabled={placement.compact}
              onChange={(minimize) => onPlacementChange({ ...placement, minimize })}
            />
            <SwitchRow
              label="Restart button"
              checked={placement.restart}
              disabled={placement.compact}
              onChange={(restart) => onPlacementChange({ ...placement, restart })}
            />
          </div>
        )}
      </PanelContent>
    </Panel>
  );
}

/** A setting with a switch: its name on the left, the switch on the right. Only the switch itself toggles; its words
 * name it but aren't a target. Disabled, the row greys out and the switch keeps its state. */
function SwitchRow({
  label,
  checked,
  disabled = false,
  onChange,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <div className={styles.switchRow} data-disabled={disabled ? "" : undefined}>
      <span id={id}>{label}</span>
      <Switch size="lg" aria-labelledby={id} checked={checked} disabled={disabled} onCheckedChange={onChange} />
    </div>
  );
}

/** The panel's close button, on the modal only: a drawer is swiped away, or closed by a tap above it. */
function ModalClose() {
  if (usePanelKind() === "drawer") return null;
  return (
    <PanelClose className={styles.panelClose} aria-label="Close">
      <X aria-hidden="true" />
    </PanelClose>
  );
}

/**
 * A phone, drawn small: an outline with the dock along its top, where that place puts it; compact, a dot there, the
 * ellipsis alone.
 */
function PhoneIcon({ align, compact }: { align: DockAlign; compact: boolean }) {
  return (
    <svg className={styles.phone} viewBox="0 0 24 36" aria-hidden="true">
      <rect className={styles.phoneBody} x="1" y="1" width="22" height="34" rx="4" />
      {compact ? (
        <circle className={styles.phoneDock} cx={{ left: 6, center: 12, right: 18 }[align]} cy="6" r="2" />
      ) : (
        <rect className={styles.phoneDock} x={{ left: 4, center: 7, right: 10 }[align]} y="4.5" width="10" height="3" rx="1.5" />
      )}
    </svg>
  );
}
