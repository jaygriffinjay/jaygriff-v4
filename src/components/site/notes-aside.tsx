import NextLink from "next/link";
import type { NotesNav } from "@/lib/goatboat";
import { NotesList } from "./notes-list";
import styles from "./notes-aside.module.css";

/**
 * The project's notes as a left column beside the article, on full desktop. PageLayout places it; narrower screens use the notes button instead.
 * Notes with no project share goatboat's unfiled catch-all, which has no page of its own, so its title leads to every note instead.
 */
export function NotesAside({ nav }: { nav: NotesNav }) {
  const { project } = nav;
  return (
    <aside className={styles.aside} aria-label={project.unfiled ? "Unfiled notes" : "Project notes"}>
      <NextLink href={project.unfiled ? "/notes" : `/projects/${project.slug}/notes`} className={styles.title}>
        {project.unfiled ? "Unfiled notes" : project.title}
      </NextLink>
      <NotesList nav={nav} />
    </aside>
  );
}
