"use client";

import { useState } from "react";
import { NavPanel } from "./nav-panel";

/**
 * A trigger on the home feed (a day's heading) that opens a panel with the day in full, laid out as the feed lays
 * out a single entry: a modal, or a drawer on a phone. The listing comes in as children, so it can be drawn on the
 * server; this only holds whether the panel is open.
 */
export function GroupPanel({
  label,
  title,
  triggerClassName,
  children,
}: {
  /** What the trigger says. */
  label: string;
  title: string;
  triggerClassName?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <NavPanel
      open={open}
      onOpenChange={setOpen}
      triggerClassName={triggerClassName}
      trigger={label}
      title={title}
      closeLabel="Close"
    >
      {children}
    </NavPanel>
  );
}
