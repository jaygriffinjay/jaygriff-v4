import Image from "next/image";
import NextLink from "next/link";
import { formatDate } from "@/lib/dates";
import type { FeedItem, NotesPage } from "@/lib/goatboat";
import { cn } from "@/lib/utils";
import { ClampedSummary } from "./clamped-summary";
import styles from "./note-cards.module.css";

type Card = Pick<NotesPage, "path" | "title" | "description" | "publishedAt"> & { cover?: FeedItem["cover"] };

/**
 * A grid of page cards, each whole card the link: a picture if the page has one, its title, a few lines of its summary
 * and its date. Three columns suits a long list; four suits a short one of up to four (see the module for the widths).
 * `ellipsis="bright"` ends a cut summary in a blue ellipsis: for a few cards, not a page full of them.
 */
export function NoteCards({
  pages,
  columns = 3,
  ellipsis = "plain",
  className,
}: {
  pages: Card[];
  columns?: 3 | 4;
  ellipsis?: "plain" | "bright";
  className?: string;
}) {
  return (
    <ul className={cn(styles.grid, className)} data-columns={columns}>
      {pages.map((page) => (
        <li key={page.path} className={styles.item}>
          <NextLink href={page.path} className={styles.card}>
            {page.cover && (
              // The title under it names the page, so the picture says nothing to a screen reader
              <Image
                src={page.cover.url}
                alt=""
                width={page.cover.width ?? 1280}
                height={page.cover.height ?? 720}
                sizes="(min-width: 40rem) 21rem, 50vw"
                unoptimized={page.cover.url.endsWith(".svg")}
                className={styles.cover}
              />
            )}
            <span className={styles.title}>{page.title}</span>
            {page.description &&
              (ellipsis === "bright" ? (
                <ClampedSummary text={page.description} />
              ) : (
                <span className={styles.description}>{page.description}</span>
              ))}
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
