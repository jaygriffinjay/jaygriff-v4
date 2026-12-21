// goatboat: a5331160-cb7f-4e35-a58a-0b7a176fdae0
import Image from "next/image";
import NextLink from "next/link";
import { ExternalLink } from "lucide-react";
import { OwnWords } from "@/components/site/own-words";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { H3, Paragraph } from "@/components/typography";
import { getHomeFeed, leadPicture, type ContentItem } from "@/lib/goatboat";
import { PAINTING } from "@/lib/site-images";
import { cn } from "@/lib/utils";
import styles from "./page.module.css";

/** What an entry in the feed is. Games are artifacts, named for what they are. */
type Kind = "post" | "project" | "game" | "artifact" | "image" | "link" | "quote";

// What each kind is called on its chip, one and several
const KIND_NAME: Record<Kind, [string, string]> = {
  post: ["Post", "Posts"],
  project: ["Project", "Projects"],
  game: ["Game", "Games"],
  artifact: ["Gem", "Gems"],
  image: ["Image", "Images"],
  link: ["Link", "Links"],
  quote: ["Quote", "Quotes"],
};

// The sections that hold Jay's own writing, standing in for posts until there are some
const WRITING_SECTIONS = new Set(["thoughts-on-ai", "personal"]);

// Mocked: my words on each thing
const WORDS = {
  project:
    "I kept holding a screenshot up to a design to check whether things lined up. This puts rulers and guides on any page, so I can measure instead of squint. It started as a weekend thing and became the tool I open most when I'm doing layout work.",
  games:
    "Part of building a game SDK: each of these is a small game made on it, and a round of working out how to prompt a model for games that actually feel good to play. The SDK handles saving, sizing and input, so each game is only its own rules.",
  artifact:
    "I wanted to see what chaotic formulas look like drawn as light, and whether a browser could render them at print size. It can: some of these are on my wall now.",
  image: "Drawn in Paint, years ago, with no plan. Still my favourite thing I've made with a mouse.",
  link: "The blog that got me thinking about labels on a feed: entries, links and quotes in one timeline, each its own shape, so you can tell what you're looking at before you read it.",
  quote: "I keep coming back to this one when a design starts growing options. If I can't explain how it works, it won't keep working.",
};

/** Real entries from the feed: two pieces of writing, a project, the newest games, and one gem that isn't a game. */
async function load() {
  const { items } = await getHomeFeed(400, "latest", "all").catch(() => ({ items: [] as ContentItem[] }));
  const posts = items.filter((i) => !i.projectCard && i.section && WRITING_SECTIONS.has(i.section.slug)).slice(0, 2);
  const project = items.find((i) => i.projectCard);
  const artifacts = items.filter((i) => i.type === "artifact" && leadPicture(i.assets));
  const isGame = (i: ContentItem) => i.tags?.includes("browser-games");
  const games = artifacts.filter(isGame).slice(0, 6);
  const artifact = artifacts.find((i) => !isGame(i));
  return { posts, project, games, artifact };
}

/** A kind's coloured chip, with a count for a group. */
function Chip({ kind, count }: { kind: Kind; count?: number }) {
  const [one, several] = KIND_NAME[kind];
  return (
    <span className={styles.chip} data-kind={kind}>
      {count && count > 1 ? `${several} · ${count}` : one}
    </span>
  );
}

/** A page's own picture, linking to it, sized by its class; a dashed stand-in for a post without one. */
function Picture({ item, className, sizes }: { item: ContentItem; className?: string; sizes: string }) {
  const image = leadPicture(item.assets);
  if (!image) return <div className={cn(styles.placeholder, className)}>its picture</div>;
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

/** One entry: its chip over its parts. */
function Entry({ kind, count, children }: { kind: Kind; count?: number; children: React.ReactNode }) {
  return (
    <article className={styles.entry}>
      <Chip kind={kind} count={count} />
      {children}
    </article>
  );
}

/** A day: its heading over its entries. */
function Day({ day, children }: { day: string; children: React.ReactNode }) {
  return (
    <section className={styles.day}>
      <H3 className={styles.dayHeading}>{day}</H3>
      {children}
    </section>
  );
}

/** A post: its title and opening beside its picture. */
function Post({ item }: { item: ContentItem }) {
  return (
    <Entry kind="post">
      <div className={styles.side}>
        <div className={styles.sideText}>
          <NextLink href={item.path} className={styles.bigTitle}>
            {item.title}
          </NextLink>
          <p className={styles.excerpt}>{item.intro ?? item.description}</p>
        </div>
        <Picture item={item} className={styles.sidePicture} sizes="14rem" />
      </div>
    </Entry>
  );
}

export default async function OneFeedPage() {
  const { posts, project, games, artifact } = await load();
  const [post, secondPost] = posts;

  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        The home feed as one feed of the things I put out: posts, projects, gems, images, links and quotes. Notes,
        design tests and samples live in the notes, not here, and there are no filters: posts, projects and games have
        their own pages in the site's menu. Each entry has a chip saying what it is; my words on a thing sit under it
        by my face, one line until opened, and open from the start on a link or a quote, where they're the point. My
        words, the image, the link and the quote are mocked up; the rest is real.
      </Paragraph>

      <div className={styles.feed}>
        <Day day="Sunday, December 20, 2026">
          {post && <Post item={post} />}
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
          {games.length > 0 && (
            <Entry kind="game" count={games.length}>
              <OwnWords>{WORDS.games}</OwnWords>
              <div className={styles.thumbs}>
                {games.map((game) => (
                  <div key={game.id} className={styles.thumb}>
                    <Picture item={game} sizes="8rem" />
                    <NextLink href={game.path} className={styles.thumbTitle}>
                      {game.title}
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
            <OwnWords open>{WORDS.link}</OwnWords>
          </Entry>
          <Entry kind="quote">
            <blockquote className={styles.quote}>
              <p>Simplicity is prerequisite for reliability.</p>
              <footer>Edsger W. Dijkstra</footer>
            </blockquote>
            <OwnWords open>{WORDS.quote}</OwnWords>
          </Entry>
        </Day>

        <Day day="Friday, December 18, 2026">
          {secondPost && <Post item={secondPost} />}
          {artifact && (
            <Entry kind="artifact">
              <div className={styles.side}>
                <div className={styles.sideText}>
                  <NextLink href={artifact.path} className={styles.bigTitle}>
                    {artifact.title}
                  </NextLink>
                  <p className={styles.tagline}>{artifact.description}</p>
                </div>
                <Picture item={artifact} className={styles.sidePicture} sizes="14rem" />
              </div>
              <OwnWords>{WORDS.artifact}</OwnWords>
            </Entry>
          )}
        </Day>
      </div>
    </PageLayout>
  );
}
