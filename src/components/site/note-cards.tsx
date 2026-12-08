import Image from "next/image";
import NextLink from "next/link";
import { formatDate } from "@/lib/dates";
import type { FeedItem, NotesPage } from "@/lib/goatboat";
import { cn } from "@/lib/utils";
import { Artifact } from "./artifact";
import { ClampedSummary } from "./clamped-summary";
import { Spotlight } from "./spotlight";
import styles from "./note-cards.module.css";

type Card = Pick<NotesPage, "path" | "title" | "description" | "publishedAt"> & {
  cover?: FeedItem["cover"];
  /** Where an artifact's html file is hosted; with a picture too, the card is an artifact's. */
  html?: string | null;
  /** A short label after the date, e.g. which subproject the note belongs to */
  tag?: string;
};
type Ellipsis = "plain" | "bright";

/**
 * A grid of page cards: a picture if the page has one, its title, a few lines of its summary and its date. A page's
 * whole card is the link. An artifact's is like its cards elsewhere: the picture opens it fullscreen right there, and
 * the text under it goes to its page. Three columns suits a long list; four suits a short one of up to four (see the
 * module for the widths). `ellipsis="bright"` ends a cut summary in a blue ellipsis: for a few cards, not a page full.
 * `spotlight` lights a page's card where the pointer is, instead of its whole ring: for the home page's written notes.
 * An artifact's card never takes it. `glass` makes the cards clear panes, like the homepage asides (src/styles/glass-box.css).
 */
export function NoteCards({
  pages,
  columns = 3,
  ellipsis = "plain",
  spotlight = false,
  glass = false,
  className,
}: {
  pages: Card[];
  columns?: 3 | 4;
  ellipsis?: Ellipsis;
  spotlight?: boolean;
  glass?: boolean;
  className?: string;
}) {
  const grid = (
    <ul className={cn(styles.grid, className)} data-columns={columns} data-glass={glass || undefined}>
      {pages.map((page) => (
        <li key={page.path} className={styles.item}>
          {page.html && page.cover ? (
            <div className={styles.card}>
              <div className={styles.coverGap}>
                <Artifact
                  src={page.html}
                  title={page.title}
                  description={page.description}
                  href={page.path}
                  poster={<Cover cover={page.cover} />}
                />
              </div>
              <NextLink href={page.path} className={styles.text}>
                <CardText page={page} ellipsis={ellipsis} />
              </NextLink>
            </div>
          ) : (
            <NextLink href={page.path} className={styles.card} data-spotlight={spotlight ? "" : undefined}>
              {page.cover && <Cover cover={page.cover} className={styles.coverGap} />}
              <CardText page={page} ellipsis={ellipsis} />
            </NextLink>
          )}
        </li>
      ))}
    </ul>
  );
  return spotlight ? <Spotlight>{grid}</Spotlight> : grid;
}

/** A card's picture. The title under it names the page, so the picture says nothing to a screen reader. */
function Cover({ cover, className }: { cover: NonNullable<Card["cover"]>; className?: string }) {
  return (
    <Image
      src={cover.url}
      alt=""
      width={cover.width ?? 1280}
      height={cover.height ?? 720}
      sizes="(min-width: 40rem) 21rem, 50vw"
      unoptimized={cover.url.endsWith(".svg")}
      className={cn(styles.cover, className)}
    />
  );
}

/** A card's title, summary and date. */
function CardText({ page, ellipsis }: { page: Card; ellipsis: Ellipsis }) {
  return (
    <>
      <span className={styles.title}>{page.title}</span>
      {page.description &&
        (ellipsis === "bright" ? (
          <ClampedSummary text={page.description} />
        ) : (
          <span className={styles.description}>{page.description}</span>
        ))}
      {/* publishedAt, not updatedAt: any edit (even re-filing) bumps updatedAt */}
      {(page.publishedAt || page.tag) && (
        <span className={styles.date}>
          {page.publishedAt && <time dateTime={page.publishedAt}>{formatDate(page.publishedAt)}</time>}
          {page.publishedAt && page.tag && " · "}
          {page.tag}
        </span>
      )}
    </>
  );
}
