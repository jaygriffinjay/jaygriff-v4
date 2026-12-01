import NextLink from "next/link";
import { formatDate } from "@/lib/dates";
import type { NotesPage } from "@/lib/goatboat";
import { cn } from "@/lib/utils";
import styles from "./note-cards.module.css";

/** A grid of note cards: two columns on phones, three from tablets up. Each whole card is the link. */
export function NoteCards({ pages, className }: { pages: NotesPage[]; className?: string }) {
  return (
    <ul className={cn(styles.grid, className)}>
      {pages.map((page) => (
        <li key={page.path} className={styles.item}>
          <NextLink href={page.path} className={styles.card}>
            <span className={styles.title}>{page.title}</span>
            {page.description && <span className={styles.description}>{page.description}</span>}
            {/* publishedAt, not updatedAt: any edit (even re-filing) bumps updatedAt */}
            {page.publishedAt && (
              <time dateTime={page.publishedAt} className={styles.date}>
                {formatDate(page.publishedAt)}
              </time>
            )}
          </NextLink>
        </li>
      ))}
    </ul>
  );
}
