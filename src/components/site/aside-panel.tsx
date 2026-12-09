"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { NavPanel } from "./nav-panel";
import styles from "./aside-panel.module.css";

/**
 * A homepage aside's way in: a chip, placed by the aside in its bottom-right corner, that opens something richer than
 * the page it's about (a modal, or a drawer on a phone). Not a nav link: what it opens rewards the click, and ends with
 * the way to the full page. The content comes in as children, so it can be drawn on the server; this only holds whether
 * the panel is open.
 */
export function AsidePanel({
  label,
  title,
  subtitle,
  className,
  children,
}: {
  /** What the chip says: what it opens, not where it goes. */
  label: string;
  title: string;
  subtitle?: string;
  /** Where the chip sits in the aside (its alignment), from the aside's module. */
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <NavPanel
      open={open}
      onOpenChange={setOpen}
      triggerClassName={cn(styles.trigger, className)}
      trigger={label}
      title={title}
      subtitle={subtitle}
      closeLabel="Close"
    >
      {children}
    </NavPanel>
  );
}
