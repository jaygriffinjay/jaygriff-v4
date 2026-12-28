"use client";

import { useEffect, useId, useSyncExternalStore } from "react";
import { CapsLabel } from "@/components/typography";
import { Kbd } from "@/components/ui/kbd";
import { Switch } from "@/components/ui/switch";
import {
  applyNotesColumns,
  NOTES_LAYOUT_KEY,
  type NotesColumn,
  type NotesColumns,
} from "@/lib/notes-layout";
import styles from "./notes-settings.module.css";

const ALL_SHOWN: NotesColumns = { sidebar: true, rail: true };

// One copy of the choice for the whole page, so every reader sees the same object until it changes
let columns: NotesColumns | null = null;
const listeners = new Set<() => void>();

function readColumns(): NotesColumns {
  if (columns) return columns;
  try {
    columns = { ...ALL_SHOWN, ...JSON.parse(localStorage.getItem(NOTES_LAYOUT_KEY) ?? "{}") };
  } catch {
    columns = ALL_SHOWN;
  }
  return columns!;
}

function setColumn(column: NotesColumn, shown: boolean) {
  columns = { ...readColumns(), [column]: shown };
  localStorage.setItem(NOTES_LAYOUT_KEY, JSON.stringify(columns));
  applyNotesColumns(columns);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// The key for each column, pressed anywhere but in a text field
const SHORTCUT: Record<string, NotesColumn> = { "[": "sidebar", "]": "rail" };

/**
 * `[` and `]`, which hide and show the notes' sidebar and right rail from the keyboard. Rendered once by the notes
 * layout, since the switches (NotesLayoutSwitches) only exist while the layout button's popover is open.
 */
export function NotesLayoutKeys() {
  useEffect(() => {
    // The script in <head> set this on load; this covers a page reached from one that didn't load it
    applyNotesColumns(readColumns());

    const onKeyDown = (event: KeyboardEvent) => {
      const column = SHORTCUT[event.key];
      if (!column || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.isContentEditable || target?.closest("input, textarea, select")) return;
      event.preventDefault();
      setColumn(column, !readColumns()[column]);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return null;
}

/**
 * What the navbar's layout button opens on the notes, from the wide breakpoint up: switches that hide the sidebar and the
 * right rail, for reading without them. Hidden, each turns into its button above the article, as on a phone.
 */
export function NotesLayoutSwitches({ rail }: { rail: boolean }) {
  const shown = useSyncExternalStore(subscribe, readColumns, () => ALL_SHOWN);

  return (
    <section className={styles.group}>
      <h2 className={styles.heading}>
        <CapsLabel>Layout</CapsLabel>
      </h2>
      <SwitchRow label="Sidebar" shortcut="[" checked={shown.sidebar} onChange={(on) => setColumn("sidebar", on)} />
      {rail && (
        <SwitchRow label="On this page" shortcut="]" checked={shown.rail} onChange={(on) => setColumn("rail", on)} />
      )}
    </section>
  );
}

/** A setting with a switch, as in the artifact controls (artifact-dock.tsx): its name, its key, then the switch */
function SwitchRow({
  label,
  shortcut,
  checked,
  onChange,
}: {
  label: string;
  shortcut: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <div className={styles.row}>
      <span id={id} className={styles.label}>
        {label}
      </span>
      <Kbd aria-label={`Shortcut: ${shortcut}`}>{shortcut}</Kbd>
      <Switch aria-labelledby={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
