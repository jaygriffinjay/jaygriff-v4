import NextLink from "next/link";
import type { NotesNav } from "@/lib/goatboat";
import { NotesList } from "./notes-list";
import styles from "./notes-aside.module.css";

/**
 * What the notes' title says and where it leads: the project's notes front page. Notes with no project share
 * goatboat's catch-all (Misc Notes), which has no page of its own, so its title leads to every note instead.
 */
export const notesHome = ({ project }: NotesNav) =>
  project.unfiled
    ? { label: project.title, href: "/notes" }
    : { label: project.title, href: `/projects/${project.slug}/notes` };

/** The project's notes as a left column beside the article, on full desktop. PageLayout places it; narrower screens use the notes button instead. */
export function NotesAside({ nav }: { nav: NotesNav }) {
  const home = notesHome(nav);
  return (
    <aside className={styles.aside} aria-label={nav.project.unfiled ? nav.project.title : "Project notes"}>
      <NextLink href={home.href} className={styles.title}>
        {home.label}
      </NextLink>
      <NotesList nav={nav} />
    </aside>
  );
}
