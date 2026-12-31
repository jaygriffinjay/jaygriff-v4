import Image from "next/image";
import NextLink from "next/link";
import { Text } from "@/components/typography";
import { formatDate } from "@/lib/dates";
import { listNotes, type ContentPage, type FeedItem } from "@/lib/goatboat";
import { glassColors } from "@/lib/image-colors";
import { projectColors, shapeOf } from "@/lib/note-shape";
import { cn } from "@/lib/utils";
import { Artifact } from "./artifact";
import { Carousel } from "./carousel";
import { DotDissolve } from "./dot-fade";
import { DotIcon } from "./dot-icon";
import { NoteShape } from "./note-shape";
import styles from "./related-cards.module.css";

type Page = NonNullable<ContentPage["related"]>[number];

/** Each page's project, by its path. A page under /projects is in the one it's under */
async function projectsOf(pages: Page[]) {
  const notes = await listNotes();
  return pages.map(
    ({ path }) =>
      notes.find((note) => note.path === path)?.project?.slug ?? path.match(/^\/projects\/([^/]+)/)?.[1] ?? null,
  );
}

/**
 * Pages in a carousel, as cards like the menu's: a picture fading into a gradient of its colours, then a title, a few
 * lines of its summary and its date. A page with its own picture shows that. Any other gets a shape of its own in dots,
 * in its project's colour. The whole card is the link, except a game's or gem's, whose picture opens it fullscreen right
 * there. After the last comes one that goes to `all` of them, when there's somewhere for that. `lead` is an `li` before them
 * all, which scrolls away with them.
 */
export async function RelatedCards({
  pages,
  all,
  lead,
  className,
}: {
  pages: Page[];
  all?: { label: string; name: string; href: string } | null;
  lead?: React.ReactNode;
  className?: string;
}) {
  const [projects, sampled] = await Promise.all([
    projectsOf(pages),
    Promise.all(pages.map(({ cover }) => (cover ? glassColors(cover.url) : null))),
  ]);

  // Enough to fill the line at its widest, on a note with its contents beside it, where the last card is the one cut off by
  // its edge
  const full = pages.length >= 6;

  return (
    <Carousel
      dissolve
      lead={!!lead}
      all={full ? all?.href : undefined}
      label="Related pages"
      className={cn(styles.carousel, className)}
    >
      {lead}
      {pages.map((page, i) => {
        const own = projectColors(projects[i]);
        const { top, bottom, accent } = sampled[i] ?? own;
        const colors = { "--card-top": top, "--card-bottom": bottom, "--card-accent": accent } as React.CSSProperties;
        return (
          <li key={page.path} className={styles.item}>
            {page.html && page.cover ? (
              <div className={styles.card} style={colors}>
                <Artifact
                  src={page.html}
                  title={page.title}
                  description={page.description}
                  href={page.path}
                  poster={<Cover cover={page.cover} />}
                />
                <NextLink href={page.path} className={styles.textLink}>
                  <Words page={page} />
                </NextLink>
              </div>
            ) : (
              <NextLink href={page.path} className={styles.card} style={colors}>
                {page.cover ? (
                  <Cover cover={page.cover} />
                ) : (
                  <NoteShape src={shapeOf(page.path)} dot={own.dot} lit={own.lit} className={styles.shape} />
                )}
                <Words page={page} />
              </NextLink>
            )}
          </li>
        );
      })}
      {all && (
        <li className={cn(styles.item, styles.allItem)} data-edge={full || undefined}>
          <NextLink href={all.href} className={styles.allCard} aria-label={`View all ${all.name}`}>
            <DotDissolve className={styles.allDots} />
            <span className={styles.allWords}>
              <Text className={styles.allTitle}>View all</Text>
              <Text className={styles.allLabel}>{all.label}</Text>
            </span>
            <DotIcon name="chevronBold" className={styles.allChevron} />
          </NextLink>
        </li>
      )}
    </Carousel>
  );
}

/** A page's own picture. The title under it names the page, so the picture says nothing to a screen reader */
function Cover({ cover }: { cover: NonNullable<FeedItem["cover"]> }) {
  return (
    <Image
      src={cover.url}
      alt=""
      width={cover.width ?? 1280}
      height={cover.height ?? 720}
      sizes="(min-width: 56rem) 15rem, 50vw"
      unoptimized={cover.url.endsWith(".svg")}
      className={styles.cover}
    />
  );
}

/** A card's title, summary and date */
function Words({ page }: { page: Page }) {
  return (
    <span className={styles.text}>
      <Text className={styles.title}>{page.title}</Text>
      {page.description && <Text className={styles.description}>{page.description}</Text>}
      {page.publishedAt && (
        <time dateTime={page.publishedAt} className={styles.date}>
          {formatDate(page.publishedAt)}
        </time>
      )}
    </span>
  );
}
