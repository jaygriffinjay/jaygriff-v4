import Image from "next/image";
import NextLink from "next/link";
import { formatDate } from "@/lib/dates";
import { PORTRAIT } from "@/lib/site-images";
import { cn } from "@/lib/utils";
import styles from "./work-parts.module.css";

// The parts a work's own page (a gem's, a note's, a project's) adds once posts and comments are real: the projects
// it's part of, my words on it, and its notes as rows. Used by the mock work pages for now (/notes/mock-*-page).

/** My words on a work: my face beside them. */
export function OwnWords({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn(styles.ownWords, className)}>
      <Image src={PORTRAIT} alt="" width={64} height={64} className={styles.face} />
      <p className={styles.words}>{children}</p>
    </div>
  );
}

/** The projects a work is part of, as chips leading to each. */
export function PartOf({ projects, className }: { projects: { slug: string; title: string }[]; className?: string }) {
  return (
    <div className={cn(styles.partOf, className)}>
      <span className={styles.label}>Part of</span>
      {projects.map((project) => (
        <NextLink key={project.slug} href={`/projects/${project.slug}`} className={styles.chip}>
          {project.title}
        </NextLink>
      ))}
    </div>
  );
}

/** A release: its version and day, my words on it, then what's new and what's fixed, a fix leading to its issue. */
export type Release = {
  version: string;
  day: string;
  words: string;
  added: string[];
  fixed: { text: string; issue?: string }[];
};

/**
 * Releases, newest first, each a post of its own: the version and day, my words, then what's new and what's fixed,
 * each fix leading to the issue it closes.
 */
export function Releases({ name, releases, className }: { name: string; releases: Release[]; className?: string }) {
  return (
    <ol className={cn(styles.releases, className)}>
      {releases.map((release) => (
        <li key={release.version} className={styles.release}>
          <div className={styles.releaseHead}>
            <span className={styles.version}>
              {name} {release.version}
            </span>
            <span className={styles.day}>{formatDate(release.day)}</span>
          </div>
          <OwnWords>{release.words}</OwnWords>
          <ReleaseNotes release={release} className={styles.underWords} />
        </li>
      ))}
    </ol>
  );
}

/** A release's notes alone: what's new, then what's fixed, each fix leading to the issue it closes. */
export function ReleaseNotes({ release, className }: { release: Release; className?: string }) {
  return (
    <div className={cn(styles.notesOf, className)}>
      {release.added.length > 0 && (
        <div className={styles.changes}>
          <span className={styles.changesLabel}>New</span>
          <ul className={styles.changeList}>
            {release.added.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </div>
      )}
      {release.fixed.length > 0 && (
        <div className={styles.changes}>
          <span className={styles.changesLabel}>Fixed</span>
          <ul className={styles.changeList}>
            {release.fixed.map((fix) => (
              <li key={fix.text}>
                {fix.issue ? (
                  <NextLink href={fix.issue} className={styles.title}>
                    {fix.text}
                  </NextLink>
                ) : (
                  fix.text
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** A note, as a row needs it. */
export type NoteRow = {
  path: string;
  title: string;
  description: string | null;
  publishedAt: string | null;
  section?: { title: string } | null;
};

/** Notes as rows, a line between each: the day, the title (a link) over its line, and the section it's in. */
export function NoteRows({ notes, className }: { notes: NoteRow[]; className?: string }) {
  return (
    <ul className={cn(styles.notes, className)}>
      {notes.map((note) => (
        <li key={note.path} className={styles.note}>
          <span className={styles.day}>{note.publishedAt && formatDate(note.publishedAt)}</span>
          <span className={styles.text}>
            <NextLink href={note.path} className={styles.title}>
              {note.title}
            </NextLink>
            {note.description && <span className={styles.line}>{note.description}</span>}
          </span>
          {note.section && <span className={styles.section}>{note.section.title}</span>}
        </li>
      ))}
    </ul>
  );
}
