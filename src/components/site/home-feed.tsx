import Image from "next/image";
import NextLink from "next/link";
import type { ReactNode } from "react";
import { Box, ChevronRight, CodeXml } from "lucide-react";
import { MarkdownRenderer } from "@/components/markdown/MarkdownRenderer";
import { H3, H4, Muted, Paragraph } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { excerpt } from "@/lib/excerpt";
import { Artifact } from "./artifact";
import { FeedBars } from "./feed-bars";
import { GroupPanel } from "./group-panel";
import { NoteCards } from "./note-cards";
import { TrailingEllipsis } from "./trailing-ellipsis";
import { htmlFile, leadPicture, type ContentItem, type NotesNav } from "@/lib/goatboat";
import { noteTagHref } from "@/lib/page-href";
import type { RelatedNote } from "@/lib/related";
import { cn } from "@/lib/utils";
import styles from "./home-feed.module.css";

/** Where an entry's picture goes: above its title, above it but shorter, between the title and the opening, or not at all. */
export type HeroStyle = "above" | "wide" | "between" | "none";
export type MetadataField = "time" | "project" | "tags" | "authors";
export type MetadataOrder = readonly MetadataField[];
export type MetadataLayout = "inline" | "project-tags";
/** Each project's notes by slug, and each entry's related notes by path. */
export type Bars = { navs: Record<string, NotesNav | null>; related: Record<string, RelatedNote[]> };

const DEFAULT_METADATA_ORDER: MetadataOrder = ["time", "authors", "project", "tags"];
const DEFAULT_METADATA_LAYOUT: MetadataLayout = "project-tags";

// Jay is in Central time; the server's own zone (UTC on Vercel) would shift times and even days
const TIME_ZONE = "America/Chicago";

export const dayOf = (item: ContentItem) =>
  item.publishedAt
    ? new Date(item.publishedAt).toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
        timeZone: TIME_ZONE,
      })
    : "Undated";

const timeOf = (item: ContentItem) =>
  item.publishedAt
    ? new Date(item.publishedAt)
        .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: TIME_ZONE })
        .toLowerCase()
    : null;

/** Entries in groups of one day each, in the requested chronological direction. */
function byDay(items: ContentItem[], sort: "latest" | "oldest") {
  const sorted = [...items].sort((a, b) =>
    sort === "oldest"
      ? (a.publishedAt ?? "").localeCompare(b.publishedAt ?? "")
      : (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""),
  );
  const days = new Map<string, ContentItem[]>();
  for (const item of sorted) days.set(dayOf(item), [...(days.get(dayOf(item)) ?? []), item]);
  return [...days];
}

/** What an entry is in the feed: its type, or a project, when it's a project's home page standing for the project
 * (goatboat marks those with projectCard). Projects show and group as gems do. */
type Kind = ContentItem["type"] | "project";
const kindOf = (item: ContentItem): Kind => (item.projectCard ? "project" : item.type);

/** Whether an entry shows its words: posts and anything Jay wrote himself, never a project. Other pages are cards,
 * never read in the feed. */
const showsWords = (item: ContentItem) =>
  !item.projectCard && (item.type === "post" || item.authorship === "human");

/** Pages that show as cards, not as an entry with their words. */
const isCard = (item: ContentItem) => kindOf(item) === "page" && !showsWords(item);

/** A day's entries in order, with entries of one type collected into a single group at the first one's place. Entries that show their words each stand alone. */
function groupByType(items: ContentItem[]) {
  const blocks: ContentItem[][] = [];
  const groups = new Map<string, ContentItem[]>();
  for (const item of items) {
    if (showsWords(item)) {
      blocks.push([item]);
      continue;
    }
    const group = groups.get(kindOf(item));
    if (group) {
      group.push(item);
    } else {
      const fresh = [item];
      groups.set(kindOf(item), fresh);
      blocks.push(fresh);
    }
  }
  return blocks;
}

const sectionsIn = (item: ContentItem) => (item.toc ?? []).filter((e) => e.depth === 2).length;

/** A page's picture, as wide as the column, linking to the page. Pages with no picture have none. */
function Hero({
  item,
  shape,
  sizes = "(min-width: 56rem) 42rem, calc(100vw - 2rem)",
}: {
  item: ContentItem;
  shape: "above" | "wide" | "between";
  /** How wide the picture shows, so the browser asks for no more pixels than it needs. */
  sizes?: string;
}) {
  const image = leadPicture(item.assets);
  if (!image) return null;
  const picture = (
    // The title already links to the page, so this link stays out of the tab order
    <NextLink
      href={item.path}
      className={styles.hero}
      data-shape={shape}
      data-kind={kindOf(item)}
      tabIndex={-1}
      aria-hidden="true"
    >
      <Image
        src={image.url}
        alt=""
        width={1280}
        height={720}
        sizes={sizes}
        unoptimized={image.url.startsWith("/") || image.url.endsWith(".svg")}
        className={styles.image}
      />
    </NextLink>
  );
  // An artifact's picture opens it fullscreen; it loads the html file from where it's hosted, right here in the feed, with its dock
  const file = item.type === "artifact" ? htmlFile(item.assets) : null;
  return file ? (
    <Artifact src={file.url} title={item.title} description={item.description} poster={picture} href={item.path} />
  ) : (
    picture
  );
}
/** What's left after the opening, in brackets: words for prose, sections for a code page. Nothing when there's no more; the title is the way in. */
function Count({ item, moreWords }: { item: ContentItem; moreWords?: number }) {
  const left = moreWords ?? sectionsIn(item);
  if (left <= 0) return null;
  const unit = (moreWords !== undefined ? "word" : "section") + (left === 1 ? "" : "s");
  return (
    <Paragraph>
      [
      <NextLink href={item.path} className={styles.link}>
        … {left.toLocaleString("en-US")} {unit}
      </NextLink>
      ]
    </Paragraph>
  );
}
/** What a kind is called on the page, one or several: artifacts are gems, as their page (/gems) calls them. */
const typeName = (kind: Kind, count = 1) => {
  const one = kind === "artifact" ? "gem" : kind;
  return count === 1 ? one : `${one}s`;
};

/** Where a kind's badge leads, for the kinds with a page of their own. */
const KIND_HREF: Partial<Record<Kind, string>> = { artifact: "/gems", project: "/projects" };

/** Where a tag leads: artifacts to the artifacts page filtered by it, everything else to the notes tag page. */
const tagHref = (item: ContentItem, tag: string) =>
  item.type === "artifact" ? `/gems?tag=${encodeURIComponent(tag)}` : noteTagHref(tag);

/** Time, project, hashtags and authors in the selected order. */
function TagLine({
  item,
  order,
  layout,
  separators,
}: {
  item: ContentItem;
  order: MetadataOrder;
  layout: MetadataLayout;
  separators: boolean;
}) {
  const time = timeOf(item);
  const parts: Record<MetadataField, ReactNode | null> = {
    time: time ? (
      <NextLink key="time" href={item.path} className={styles.quietLink}>
        {time}
      </NextLink>
    ) : null,
    project: item.project ? (
      <NextLink key="project" href={`/projects/${item.project.slug}`} className={styles.projectLink}>
        <Box aria-hidden className={styles.projectIcon} />
        {item.project.title}
      </NextLink>
    ) : null,
    tags: item.tags?.length ? (
      <span key="tags" className={styles.hashTags}>
        {item.tags.map((tag) => (
          <NextLink key={tag} href={tagHref(item, tag)} className={styles.tagChip}>
            {tag}
          </NextLink>
        ))}
      </span>
    ) : null,
    authors: item.authors?.length ? <span>{item.authors.join(", ")}</span> : null,
  };
  const visibleParts = order.filter((field) => parts[field] !== null);
  const renderParts = (fields: MetadataField[]) =>
    fields
      .filter((field) => parts[field] !== null)
      .map((field) => (
        <span key={field} className={styles.part}>
          {parts[field]}
        </span>
      ));
  return (
    <Muted
      className={styles.tagLine}
      data-layout={layout}
      data-separators={separators ? "true" : undefined}
    >
      {layout === "project-tags" ? (
        <>
          <span className={styles.metadataRow}>{renderParts(order.filter((field) => field !== "tags"))}</span>
          {parts.tags && <span className={styles.tagGroup}>{parts.tags}</span>}
        </>
      ) : (
        visibleParts.map((field) => (
          <span key={field} className={styles.part}>
            {parts[field]}
          </span>
        ))
      )}
    </Muted>
  );
}

/** How the feed draws an entry, passed down from HomeFeed's settings. */
type EntrySettings = {
  hero: HeroStyle;
  metadataOrder: MetadataOrder;
  metadataLayout: MetadataLayout;
  metadataSeparators: boolean;
  bars?: Bars;
};

function Entry({
  item,
  hero,
  metadataOrder,
  metadataLayout,
  metadataSeparators,
  bars,
}: { item: ContentItem } & EntrySettings) {
  // Only handwritten entries are read in the feed; the rest show their description
  const cut = item.body && showsWords(item) ? excerpt(item.body) : null;
  const isCode = item.source === "approute";
  const kind = kindOf(item);
  const kindHref = KIND_HREF[kind];
  // Jay's own words come first wherever they're written: above a post's opening words, or in place of the description
  const ownWords = (item.projectCard ? item.projectCard.inMyOwnWords : item.inMyOwnWords) ?? null;
  // Until then a project opens with its tagline, the line its card shows everywhere
  const opening = ownWords ?? item.projectCard?.tagline ?? item.intro ?? item.description;
  return (
    <article className={styles.entry}>
      <div className={styles.entryFrame}>
        {(hero === "above" || hero === "wide") && <Hero item={item} shape={hero} />}
        <div className={styles.entryContent}>
          <div className={styles.titleRow}>
            <H4 className={styles.title}>
              <NextLink href={item.path} className={styles.titleLink}>
                {isCode && <CodeXml aria-label="Code page" className={styles.glyph} />}
                {item.title}
              </NextLink>
            </H4>
            {!bars && (
              <Badge variant="outline" render={kindHref ? <NextLink href={kindHref} /> : undefined}>
                {typeName(kind)}
              </Badge>
            )}
          </div>
          {hero === "between" && <Hero item={item} shape={hero} />}
          {cut && ownWords && <Paragraph>{ownWords}</Paragraph>}
          {cut ? (
            cut.moreWords > 0 ? (
              <TrailingEllipsis href={item.path} more={cut.moreWords}>
                <div className={styles.rendered}>
                  <MarkdownRenderer source={cut.markdown} images={item.images} />
                </div>
              </TrailingEllipsis>
            ) : (
              <div className={styles.rendered}>
                <MarkdownRenderer source={cut.markdown} images={item.images} />
              </div>
            )
          ) : (
            opening &&
            (sectionsIn(item) > 0 ? (
              <TrailingEllipsis href={item.path} more={sectionsIn(item)} unit="sections">
                <Paragraph>{opening}</Paragraph>
              </TrailingEllipsis>
            ) : (
              <Paragraph>{opening}</Paragraph>
            ))
          )}
          {!cut && !opening && <Count item={item} />}
          {bars ? (
            <FeedBars
              item={item}
              time={timeOf(item)}
              nav={item.project ? (bars.navs[item.project.slug] ?? null) : null}
              related={bars.related[item.path] ?? []}
            />
          ) : (
            <TagLine
              item={item}
              order={metadataOrder}
              layout={metadataLayout}
              separators={metadataSeparators}
            />
          )}
        </div>
      </div>
    </article>
  );
}

// Two tiles across on a phone, inside the page's 1rem padding and the grid's 0.75rem gap; from 40rem a tile is at most about 20rem
const GALLERY_SIZES = "(min-width: 40rem) 20rem, calc((100vw - 2.75rem) / 2)";

/**
 * Several entries of one type from the same day: just their pictures, in a grid within the column, each with its title
 * under it, and its tags too except for gems and projects. Everything is in view; nothing to scroll to. The chevron
 * beside it opens them in full.
 */
function Gallery({ items, ...entry }: { items: ContentItem[] } & EntrySettings) {
  const kind = kindOf(items[0]);
  // gems and projects each have a home page of their own, so their tiles are pictures alone
  const picturesOnly = kind === "artifact" || kind === "project";
  return (
    <article className={styles.entry}>
      <div className={cn(styles.entryFrame, styles.grouped)}>
        <div className={styles.gallery}>
          {items.map((item) => (
            <div key={item.id} className={styles.tile}>
              <Hero item={item} shape="above" sizes={GALLERY_SIZES} />
              <H4 className={styles.tileTitle}>
                <NextLink href={item.path} className={styles.titleLink}>
                  {item.title}
                </NextLink>
              </H4>
              {/* Gem and project tiles go without their tags: a grid of pictures with chips under each was too busy */}
              {!picturesOnly && <TagLine item={item} order={["tags"]} layout="inline" separators={false} />}
            </div>
          ))}
        </div>
        <More items={items} {...entry} />
      </div>
    </article>
  );
}

/**
 * The blue chevron beside a gallery or a day's note cards, halfway down, or a "6 gems ›" line under it on a narrow
 * page, where the side would cost the pictures their width: the group leads somewhere. It opens the group
 * in a panel, each entry listed in full as the feed lists one on its own; the day's heading opens the whole day.
 */
function More({ items, ...entry }: { items: ContentItem[] } & EntrySettings) {
  const kind = kindOf(items[0]);
  const what = `${items.length} ${kind === "page" ? (items.length === 1 ? "note" : "notes") : typeName(kind, items.length)}`;
  return (
    <GroupPanel
      label={
        <>
          <span className={styles.srOnly}>View </span>
          {/* shown under the group on a narrow page, where a bare icon wouldn't say what it opens; beside it, for
              screen readers only */}
          <span className={styles.moreLabel}>{what}</span>
          <ChevronRight aria-hidden="true" className={styles.moreIcon} />
        </>
      }
      title={what.replace(/^./, (c) => c.toUpperCase())}
      subtitle={dayOf(items[0])}
      triggerClassName={styles.more}
    >
      <div className={cn(styles.stream, styles.dayStream)}>
        {items.map((item) => (
          <Entry key={item.id} item={item} {...entry} />
        ))}
      </div>
    </GroupPanel>
  );
}

/**
 * A day's heading as the way into the whole day: it looks like any day heading, and opens every entry of the day in a
 * panel, each listed in full as the feed lists one on its own, notes, gems and projects included.
 */
function DayHeading({ day, items, ...entry }: { day: string; items: ContentItem[] } & EntrySettings) {
  return (
    <H3 className={styles.dayHeading}>
      <GroupPanel label={day} title={day} triggerClassName={styles.dayTrigger}>
        <div className={cn(styles.stream, styles.dayStream)}>
          {items.map((item) => (
            <Entry key={item.id} item={item} {...entry} />
          ))}
        </div>
      </GroupPanel>
    </H3>
  );
}

/** A day's notes, one or several, as the cards Related uses at the end of an article; the chevron beside them opens them in full. */
function Cards({ items, ...entry }: { items: ContentItem[] } & EntrySettings) {
  const cards = items.map((item) => {
    const image = leadPicture(item.assets);
    return {
      path: item.path,
      title: item.title,
      description: item.description,
      publishedAt: item.publishedAt,
      cover: image ? { contentId: item.id, url: image.url, alt: image.alt, width: image.width, height: image.height } : null,
    };
  });
  return (
    <article className={styles.entry}>
      {/* a single note's card is its own way in, so only a group gets the chevron */}
      <div className={cn(styles.entryFrame, items.length > 1 && styles.grouped)}>
        <NoteCards pages={cards} columns={items.length <= 4 ? 4 : 3} ellipsis="bright" />
        {items.length > 1 && <More items={items} {...entry} />}
      </div>
    </article>
  );
}

export function HomeFeed({
  items,
  sort = "latest",
  hero = "wide",
  metadataOrder = DEFAULT_METADATA_ORDER,
  metadataLayout = DEFAULT_METADATA_LAYOUT,
  metadataSeparators = false,
  bars,
  className,
}: {
  items: ContentItem[];
  sort?: "latest" | "oldest";
  hero?: HeroStyle;
  metadataOrder?: MetadataOrder;
  metadataLayout?: MetadataLayout;
  metadataSeparators?: boolean;
  /** Show each entry's details as bars, with each project's notes and each entry's related notes for their panels. */
  bars?: Bars;
  className?: string;
}) {
  return (
    <div className={cn(styles.feed, className)}>
      {byDay(items, sort).map(([day, dayItems]) => (
        <section key={day} className={styles.day}>
          <DayHeading
            day={day}
            items={dayItems}
            hero={hero}
            metadataOrder={metadataOrder}
            metadataLayout={metadataLayout}
            metadataSeparators={metadataSeparators}
            bars={bars}
          />
          <div className={styles.stream}>
            {groupByType(dayItems).map((block) =>
              isCard(block[0]) ? (
                <Cards
                  key={block[0].id}
                  items={block}
                  hero={hero}
                  metadataOrder={metadataOrder}
                  metadataLayout={metadataLayout}
                  metadataSeparators={metadataSeparators}
                  bars={bars}
                />
              ) : block.length > 1 ? (
                <Gallery
                  key={block[0].id}
                  items={block}
                  hero={hero}
                  metadataOrder={metadataOrder}
                  metadataLayout={metadataLayout}
                  metadataSeparators={metadataSeparators}
                  bars={bars}
                />
              ) : (
                <Entry
                  key={block[0].id}
                  item={block[0]}
                  hero={hero}
                  metadataOrder={metadataOrder}
                  metadataLayout={metadataLayout}
                  metadataSeparators={metadataSeparators}
                  bars={bars}
                />
              ),
            )}
          </div>
        </section>
      ))}
    </div>
  );
}