// goatboat: c3dc2700-4ffe-4200-a093-55f941c310a7
import Image from "next/image";
import NextLink from "next/link";
import { ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { H2, H3, Paragraph } from "@/components/typography";
import { formatDate } from "@/lib/dates";
import { getHomeFeed, leadPicture, type ContentItem } from "@/lib/goatboat";
import { PAINTING } from "@/lib/site-images";
import { cn } from "@/lib/utils";
import { FeedFilter } from "./feed-filter";
import { OwnWords } from "@/components/site/own-words";
import { Workshop, type Shelf } from "./workshop";
import styles from "./page.module.css";

/** The kinds the feed holds: a thing and what I said about it, or my own writing. */
type FeedKind = "writing" | "project" | "gem" | "image" | "link" | "quote";
/** The kinds that pile up in the workshop instead. */
type ShelfKind = "record" | "lab" | "sample";

// What each feed kind is called on its chip and its filter
const KIND_NAME: Record<FeedKind, [string, string]> = {
  writing: ["Writing", "Writing"],
  project: ["Project", "Projects"],
  gem: ["Game", "Games"],
  image: ["Image", "Images"],
  link: ["Link", "Links"],
  quote: ["Quote", "Quotes"],
};

// Sections that hold design tests and Jay's own writing, in any project
const LAB_SECTIONS = new Set(["ui-testing", "tests", "components"]);
const WRITING_SECTIONS = new Set(["thoughts-on-ai", "personal"]);

const kindOf = (item: ContentItem): FeedKind | ShelfKind | null => {
  if (item.projectCard) return "project";
  if (item.type === "artifact") return "gem";
  const section = item.section?.slug;
  if (section === "issues") return null;
  if (section === "samples") return "sample";
  if (item.type === "post" || item.authorship === "human" || (section && WRITING_SECTIONS.has(section)))
    return "writing";
  if (section && LAB_SECTIONS.has(section)) return "lab";
  return "record";
};

// Mocked: my words on the project, the games, the link, the quote and the image, and a line for each shelf
const WORDS = {
  project:
    "I kept holding a screenshot up to a design to check whether things lined up. This puts rulers and guides on any page, so I can measure instead of squint. It started as a weekend thing and became the tool I open most when I'm doing layout work.",
  gem: "Part of building a game SDK: each of these is a small game made on it, and a round of working out how to prompt a model for games that actually feel good to play. The SDK handles saving, sizing and input, so each game is only its own rules.",
  link: "The blog that got me thinking about chips on a feed: entries, links and quotes in one timeline, each its own shape, so you can tell what you're looking at before you read it.",
  quote: "I keep coming back to this one when a design starts growing options. If I can't explain how it works, it won't keep working.",
  image: "Drawn in Paint, years ago, with no plan. It's still my favourite thing I've made with a mouse.",
  record: "How and why I build: the decisions, plans and explainers that come out of the work.",
  lab: "Before I settle on a look, I put the options side by side and pick one.",
  sample: "Stand-in posts Claude wrote so I can see how the site lays out writing and code.",
};

// How many of each feed kind make the mock, and how many of each shelf's newest it lists
const WANT: Partial<Record<FeedKind, number>> = { writing: 1, project: 1, gem: 6 };
const SHELF_SIZE = 12;

/** Real entries from the feed: the newest of the feed's kinds, and every page on each shelf, newest first. */
async function load() {
  const { items } = await getHomeFeed(400, "latest", "all").catch(() => ({ items: [] as ContentItem[] }));
  const feed: Record<string, ContentItem[]> = {};
  const shelves: Record<ShelfKind, ContentItem[]> = { record: [], lab: [], sample: [] };
  for (const item of items) {
    const kind = kindOf(item);
    if (!kind) continue;
    if (kind === "record" || kind === "lab" || kind === "sample") shelves[kind].push(item);
    else if ((feed[kind] ??= []).length < (WANT[kind] ?? 0)) feed[kind].push(item);
  }
  return { feed, shelves };
}

/** A kind's coloured chip, with a count for a group. */
function Chip({ kind, count }: { kind: FeedKind; count?: number }) {
  const [one, several] = KIND_NAME[kind];
  return (
    <span className={styles.chip} data-kind={kind}>
      {count && count > 1 ? `${several} · ${count}` : one}
    </span>
  );
}

/** A page's own picture, linking to it, sized by its class. */
function Picture({ item, className, sizes }: { item: ContentItem; className?: string; sizes: string }) {
  const image = leadPicture(item.assets);
  if (!image) return null;
  return (
    <NextLink href={item.path} className={cn(styles.picture, className)} tabIndex={-1} aria-hidden>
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
}

/** One entry: its chip over its parts, marked with its kind for the filters. */
function Entry({ kind, count, children }: { kind: FeedKind; count?: number; children: React.ReactNode }) {
  return (
    <article className={styles.entry} data-kind={kind}>
      <Chip kind={kind} count={count} />
      {children}
    </article>
  );
}

/** A day: its heading over its entries, marked for the filters, which hide a day left empty. */
function Day({ day, children }: { day: string; children: React.ReactNode }) {
  return (
    <section className={styles.day} data-day>
      <H3 className={styles.dayHeading}>{day}</H3>
      {children}
    </section>
  );
}

export default async function SignalFeedPage() {
  const { feed, shelves } = await load();
  const [writing] = feed.writing ?? [];
  const [project] = feed.project ?? [];
  const gems = feed.gem ?? [];

  const shelf = (kind: ShelfKind, name: string): Shelf => ({
    kind,
    name,
    count: shelves[kind].length,
    preface: WORDS[kind],
    pages: shelves[kind].slice(0, SHELF_SIZE).map((page) => ({
      path: page.path,
      title: page.title,
      date: page.publishedAt ? formatDate(page.publishedAt) : "",
    })),
    href: "/notes",
  });

  return (
    <PageLayout
      aside={
        <Workshop
          shelves={[shelf("record", "Notes"), shelf("lab", "Design tests"), shelf("sample", "Samples")]}
        />
      }
    >
      <PageHeader />
      <Paragraph>
        A feed of only what I made or found and said something about, and my own writing. Notes, design tests and
        samples, which pile up as I work, never lengthen it: they have a box of their own beside it (above it on a
        phone), the same size however many there are. The filters narrow the feed to one kind. My words show one line;
        click to read the rest. The words, the link, the quote and the image post are mocked up; the rest is real.
      </Paragraph>

      <H2>The feed</H2>
      <FeedFilter
        filters={(Object.keys(KIND_NAME) as FeedKind[]).map((kind) => ({ kind, name: KIND_NAME[kind][1] }))}
      >
        <Day day="Sunday, December 20, 2026">
          {writing && (
            <Entry kind="writing">
              <div className={styles.side}>
                <div className={styles.sideText}>
                  <NextLink href={writing.path} className={styles.bigTitle}>
                    {writing.title}
                  </NextLink>
                  <p className={styles.excerpt}>{writing.intro ?? writing.description}</p>
                </div>
                <div className={styles.placeholder}>its picture</div>
              </div>
            </Entry>
          )}
          {project && (
            <Entry kind="project">
              <div className={styles.side}>
                <div className={styles.sideText}>
                  <NextLink href={project.path} className={styles.bigTitle}>
                    {project.title}
                  </NextLink>
                  <p className={styles.tagline}>{project.projectCard?.tagline ?? project.description}</p>
                </div>
                <Picture item={project} className={styles.sidePicture} sizes="14rem" />
              </div>
              <OwnWords>{WORDS.project}</OwnWords>
            </Entry>
          )}
          {gems.length > 0 && (
            <Entry kind="gem" count={gems.length}>
              <OwnWords>{WORDS.gem}</OwnWords>
              <div className={styles.thumbs}>
                {gems.map((gem) => (
                  <div key={gem.id} className={styles.thumb}>
                    <Picture item={gem} sizes="8rem" />
                    <NextLink href={gem.path} className={styles.thumbTitle}>
                      {gem.title}
                    </NextLink>
                  </div>
                ))}
              </div>
            </Entry>
          )}
        </Day>

        <Day day="Saturday, December 19, 2026">
          <Entry kind="image">
            <Image
              src={PAINTING}
              alt="A Paint drawing of overlapping blue and teal shapes"
              width={1280}
              height={722}
              sizes="(min-width: 56rem) 42rem, 100vw"
              className={styles.bigImage}
            />
            <OwnWords>{WORDS.image}</OwnWords>
          </Entry>
          <Entry kind="link">
            <a href="https://simonwillison.net/" className={styles.linkTitle}>
              Simon Willison's Weblog
              <ExternalLink aria-hidden className={styles.linkIcon} />
            </a>
            <span className={styles.domain}>simonwillison.net</span>
            <OwnWords>{WORDS.link}</OwnWords>
          </Entry>
          <Entry kind="quote">
            <blockquote className={styles.quote}>
              <p>Simplicity is prerequisite for reliability.</p>
              <footer>Edsger W. Dijkstra</footer>
            </blockquote>
            <OwnWords>{WORDS.quote}</OwnWords>
          </Entry>
        </Day>
      </FeedFilter>
    </PageLayout>
  );
}
