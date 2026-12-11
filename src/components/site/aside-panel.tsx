"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { NavPanel } from "./nav-panel";
import styles from "./aside-panel.module.css";

/**
 * A homepage aside's way in: a chip, placed by the aside in its corner, that opens something richer than the page it's
 * about (a modal, or a drawer on a phone). Not a nav link: what it opens rewards the click, and ends with the way to
 * the full page. Or, given `trigger`, something of the aside's own opens it instead (the bio's portrait), drawn and
 * styled by the aside. The content comes in as children, so it can be drawn on the server; this only holds whether the
 * panel is open.
 */
export function AsidePanel({
  label,
  trigger,
  title,
  subtitle,
  className,
  children,
}: {
  /** What the chip says: what it opens, not where it goes. */
  label?: string;
  /** In place of the chip, what opens the panel, styled by `className`; its text or alt names the button. */
  trigger?: React.ReactNode;
  title: string;
  subtitle?: string;
  /** Where the chip sits in the aside (its alignment), or the whole look of a `trigger`, from the aside's module. */
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <NavPanel
      open={open}
      onOpenChange={setOpen}
      triggerClassName={trigger ? className : cn(styles.trigger, className)}
      trigger={trigger ?? label}
      title={title}
      subtitle={subtitle}
      closeLabel="Close"
    >
      {children}
    </NavPanel>
  );
}
