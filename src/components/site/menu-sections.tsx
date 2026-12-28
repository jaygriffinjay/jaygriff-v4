"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { Text } from "@/components/typography";
import { useMenuData, type Loaded } from "@/hooks/use-menu-data";
import type { MenuProject } from "@/lib/menu";
import { DotIcon } from "./dot-icon";
import { ExpandAllToggle } from "./expand-all-toggle";
import {
  About,
  Contact,
  Games,
  Gems,
  Notes,
  Posts,
  Projects,
  type ArtifactHere,
  type NoteHere,
} from "./menu-contents";
import styles from "./menu-sections.module.css";

/** The menu's sections, in order: each one's own page, and the other pages that count as being in it */
const sections: {
  label: string;
  href: string;
  also?: string[];
  Content: React.ComponentType<{
    data: Loaded;
    note?: NoteHere;
    project: MenuProject | null;
    artifact: ArtifactHere | null;
  }>;
}[] = [
  { label: "Projects", href: "/projects", Content: Projects },
  { label: "Posts", href: "/posts", Content: Posts },
  { label: "Notes", href: "/notes", also: ["/tags"], Content: Notes },
  { label: "Gems", href: "/gems", Content: Gems },
  { label: "Games", href: "/games", Content: Games },
  { label: "About", href: "/about", also: ["/resume", "/my-stack", "/source", "/license"], Content: About },
  { label: "Contact", href: "/contact", Content: Contact },
];

const isIn = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

/** The section a page is in, if any */
const sectionOf = (pathname: string) =>
  sections.find(({ href, also = [] }) => [href, ...also].some((page) => isIn(pathname, page)))?.label;

// ─── the width ─────────────────────────────────────────────────

// Where the menu turns into two halves, as in the module: a phone on its side, a small tablet
const HALVES = "(min-width: 40rem)";

function useHalves() {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(HALVES);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(HALVES).matches,
    () => false,
  );
}

// ─── the sections ──────────────────────────────────────────────

/** One section: its name in dots, which opens what's in it */
function Section({
  label,
  open,
  current,
  onToggle,
  children,
}: {
  label: string;
  open: boolean;
  current: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <li className={styles.item}>
      <button
        type="button"
        className={styles.section}
        aria-expanded={open}
        aria-controls={id}
        aria-current={current || undefined}
        onClick={onToggle}
      >
        <Text className={styles.label}>{label}</Text>
        <DotIcon name="chevron" className={styles.chevron} />
      </button>
      {/* inert while closed: it's still there, only folded to no height */}
      <div id={id} className={styles.fold} data-open={open || undefined} inert={!open}>
        <div className={styles.clip}>
          <div className={styles.inside}>{children}</div>
        </div>
      </div>
    </li>
  );
}

/**
 * The phone menu's sections (mobile-menu.tsx), each opening to something of its own, with a button on to its page. It
 * starts with the one you're in open. Any number can be, with a button for all of them at once; with the width for two
 * halves, the names on the left and what's in the open one on the right, exactly one is. `note`, `project` and
 * `artifact` are the ones you're on, for their sections. `onNavigate` hears a link here being followed, so the menu can
 * close even when it goes to the page you're on.
 */
export function MenuSections({
  pathname,
  note,
  project,
  artifact,
  onNavigate,
}: {
  pathname: string;
  note?: NoteHere;
  project: MenuProject | null;
  artifact: ArtifactHere | null;
  onNavigate: () => void;
}) {
  const data = useMenuData();
  const halves = useHalves();
  // A game's page is under /gems too, so its page says which it is
  const current = artifact?.section ?? sectionOf(pathname);
  const [open, setOpen] = useState<string[]>(current ? [current] : []);
  const shown = halves ? [open.at(-1) ?? current ?? sections[0].label] : open;

  function toggle(label: string) {
    const rest = open.filter((other) => other !== label);
    // In two halves, choosing the one that's showing leaves it showing
    setOpen(!halves && open.includes(label) ? rest : [...rest, label]);
  }

  // Heard here for every link in the sections, and in an open game's panel; not one opened in a new tab
  function onClick(event: React.MouseEvent) {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    if ((event.target as Element).closest('a[href^="/"]')) onNavigate();
  }

  return (
    <nav aria-label="Site" className={styles.nav} onClick={onClick}>
      {!halves && (
        <ExpandAllToggle
          anyOpen={open.length > 0}
          onToggle={() => setOpen(open.length > 0 ? [] : sections.map(({ label }) => label))}
          className={styles.toggleAll}
        />
      )}
      <ul className={styles.sections}>
        {sections.map(({ label, Content }) => (
          <Section
            key={label}
            label={label}
            open={shown.includes(label)}
            current={current === label}
            onToggle={() => toggle(label)}
          >
            <Content data={data} note={note} project={project} artifact={artifact} />
          </Section>
        ))}
      </ul>
    </nav>
  );
}
