// goatboat: c020f4b5-f186-4528-a8f0-6c5eccc4f05c
import Image from "next/image";
import NextLink from "next/link";
import { Box, Gamepad2, Image as ImageIcon, Link2, PenLine, Quote, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { PostFeed, type PostComment, type PostInfo } from "@/components/site/post-feed";
import { H2, Paragraph } from "@/components/typography";
import { getHomeFeed, leadPicture, noAssets, type Asset, type ContentItem } from "@/lib/goatboat";
import { PAINTING, PORTRAIT } from "@/lib/site-images";
import { cn } from "@/lib/utils";
import styles from "./page.module.css";

// The sections that hold Jay's own writing, standing in for posts until there are some
const WRITING_SECTIONS = new Set(["thoughts-on-ai", "personal"]);

// Mocked: my words on each thing, as a post's text
const WORDS = {
  post: "New post. Most of what I write with AI lives in chat histories I can't search or keep. Here's what I think a writer's own AI setup should look like instead.",
  secondPost: "Wrote up an idea I keep using: squeezing meaning into short symbols so a prompt says more in less.",
  project:
    "I kept holding a screenshot up to a design to check whether things lined up. So I made Page Ruler: rulers and guides on any page, so I can measure instead of squint.",
  games:
    "Six more small games, all made on the game SDK I'm building. Each one was also a round of working out how to prompt a model for games that feel good to play.",
  artifact: "Chaotic formulas drawn as light, rendered in the browser at print size. Some of these are on my wall now.",
  image: "Found this on an old hard drive. Drawn in Paint with no plan, still my favourite thing I've made with a mouse.",
  link: "The blog that got me thinking about how a feed should say what each thing is: entries, links and quotes in one timeline, each its own shape.",
  quote: "I keep coming back to this one when a design starts growing options.",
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

/** What happened, said as an action with its icon: "posted a project", "shared a link". */
type Action = { Icon: typeof Box; text: string };

/**
 * One post on the wall: my face down the left, then my name, what I did and the day on one line, my words as the
 * post's text, and the thing itself attached under them.
 */
function Post({ action, date, words, children }: { action: Action; date: string; words: string; children?: React.ReactNode }) {
  const { Icon, text } = action;
  return (
    <article className={styles.post}>
      <Image src={PORTRAIT} alt="" width={80} height={80} className={styles.avatar} />
      <div className={styles.body}>
        <div className={styles.byline}>
          <span className={styles.name}>Jay Griffin</span>
          <span className={styles.action}>
            <Icon aria-hidden className={styles.actionIcon} />
            {text}
          </span>
          <span className={styles.date}>· {date}</span>
        </div>
        <p className={styles.words}>{words}</p>
        {children}
      </div>
    </article>
  );
}

/** A page's own picture, 16:9, or a dashed stand-in for a post that would have one. */
function Picture({ item, className, sizes }: { item: ContentItem; className?: string; sizes: string }) {
  const image = leadPicture(item.assets);
  if (!image) return <div className={cn(styles.placeholder, className)}>its picture</div>;
  return (
    <Image
      src={image.url}
      alt=""
      width={1280}
      height={720}
      sizes={sizes}
      unoptimized={image.url.startsWith("/") || image.url.endsWith(".svg")}
      className={cn(styles.picture, className)}
    />
  );
}

/** A page attached to a post, as a card: its picture over its kind, title and line about itself. */
function PageCard({ item, kind, line }: { item: ContentItem; kind: string; line?: string | null }) {
  return (
    <NextLink href={item.path} className={styles.card}>
      <Picture item={item} sizes="28rem" className={styles.cardPicture} />
      <span className={styles.cardText}>
        <span className={styles.cardKind}>{kind}</span>
        <span className={styles.cardTitle}>{item.title}</span>
        {line && <span className={styles.cardLine}>{line}</span>}
      </span>
    </NextLink>
  );
}

// How many of the feed's newest entries the real wall shows; paging comes when it replaces the home feed
const REAL_LIMIT = 60;

/** A mocked entry: a stand-in for a kind with no real ones yet, with everything a real entry has, empty. */
function mockItem(item: Partial<ContentItem> & Pick<ContentItem, "id" | "type" | "title">): ContentItem {
  return {
    parentId: null,
    slug: item.id,
    path: `/mock/${item.id}`,
    status: "published",
    description: null,
    intro: null,
    body: null,
    toc: null,
    authors: null,
    authorship: null,
    authorshipNote: null,
    tags: null,
    projectId: null,
    publishedAt: "2026-12-19T18:00:00Z",
    revisedAt: null,
    sortOrder: 0,
    source: "db",
    file: null,
    missingSince: null,
    createdAt: "2026-12-19T18:00:00Z",
    updatedAt: "2026-12-19T18:00:00Z",
    link: null,
    project: null,
    section: null,
    assets: noAssets,
    ...item,
  };
}

/** A picture as a library file, for a mocked image post. */
const mockPicture = (id: number, url: string, width: number, height: number, caption: string | null): Asset => ({
  id,
  url,
  kind: "image",
  role: "gallery",
  alt: "",
  caption,
  width,
  height,
  duration: null,
  focusX: null,
  focusY: null,
  posterUrl: null,
  sortOrder: id,
});

// The kinds there are no real posts of yet: an image post of two pictures and a shared link, with my words
const MOCK_ITEMS = [
  mockItem({
    id: "mock-images",
    type: "image",
    title: "Two pictures",
    inMyOwnWords: "Found the Paint drawing on an old hard drive, and a photo from the same summer.",
    assets: {
      ...noAssets,
      gallery: [
        mockPicture(1, PAINTING, 1280, 722, "Drawn in Paint, with no plan."),
        mockPicture(2, PORTRAIT, 1254, 1254, null),
      ],
    },
  }),
  mockItem({
    id: "mock-link",
    type: "link",
    title: "Simon Willison's Weblog",
    inMyOwnWords: "The blog that got me thinking about how a feed should say what each thing is.",
    link: {
      contentId: "mock-link",
      targetUrl: "https://simonwillison.net/",
      targetTitle: "Simon Willison's Weblog",
      viaUrl: null,
      viaName: null,
    },
  }),
];

/** Mocked comments: mine on the newest set of games and the newest project, and one from a visitor, to see the two
 * side by side; none on anything else. `seen` is the kinds that have had theirs in this render, so only the newest
 * post of each gets them. */
const mockComments = (seen: Set<string>) => (post: PostInfo): PostComment[] => {
  if (post.key.endsWith("-games") && !seen.has("games")) {
    seen.add("games");
    return [
      { by: "me", day: "Dec 15", text: "If you only try one, try Weave. It's the one I keep reopening." },
      { by: "Sam", day: "Dec 16", text: "Mosaic is great on a phone. Is there a way to undo a fill?" },
      { by: "me", day: "Dec 16", text: "Not yet! Adding it to the list." },
    ];
  }
  if (post.kind === "project" && !seen.has("project")) {
    seen.add("project");
    return [{ by: "me", day: "Dec 8", text: "Started this one as a weekend thing. I'll post updates here as it grows." }];
  }
  return [];
};

export default async function PostFeedPage() {
  const [{ posts, project, games, artifact }, real] = await Promise.all([
    load(),
    getHomeFeed(REAL_LIMIT, "latest", "cool").catch(() => ({ items: [] as ContentItem[] })),
  ]);
  const [post, secondPost] = posts;

  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        The home feed as a wall of posts. Each is me doing something, said plainly: posted a project, shared a link,
        posted six games. My words are the post's text, and the thing is attached under them, no bigger than a card.
      </Paragraph>

      <H2>With real data</H2>
      <Paragraph>
        The wall as a component (PostFeed), on the feed's newest {REAL_LIMIT} entries: posts, projects, gems, images,
        links and showcase notes, never the notes that pile up as I work. A day's gems are one post, as are a day's
        images and videos, in the site's gallery. Where I haven't written my words yet, a post is its line and its
        thing alone.
      </Paragraph>
      <Paragraph>
        Click a post (its picture, its date or its comments) and it opens: the thing large, the post beside it, and its
        comments under that. A game plays there, with a button for fullscreen; a picture shows at a comfortable size,
        and a click on it opens it in the lightbox to zoom. The comments are mocked, and nothing can be sent.
      </Paragraph>
      <PostFeed items={real.items} commentsFor={mockComments(new Set())} />

      <H2>Kinds with no real posts yet</H2>
      <Paragraph>
        An image post and a shared link, mocked, through the same component: a picture opens the post, and a click on
        it there opens the lightbox; the link's card goes out to the site, and its date opens the post.
      </Paragraph>
      <PostFeed items={MOCK_ITEMS} />

      <H2>The mock</H2>
      <Paragraph>
        Where it started: my words, the image, the link and the quote mocked up, the rest real.
      </Paragraph>
      <div className={styles.wall}>
        {post && (
          <Post action={{ Icon: PenLine, text: "wrote a post" }} date="Dec 20" words={WORDS.post}>
            <PageCard item={post} kind="Post" line={post.description} />
          </Post>
        )}
        {project && (
          <Post action={{ Icon: Box, text: "posted a project" }} date="Dec 20" words={WORDS.project}>
            <PageCard item={project} kind="Project" line={project.projectCard?.tagline ?? project.description} />
          </Post>
        )}
        {games.length > 0 && (
          <Post action={{ Icon: Gamepad2, text: `posted ${games.length} games` }} date="Dec 20" words={WORDS.games}>
            <div className={styles.gallery}>
              {games.map((game) => (
                <NextLink key={game.id} href={game.path} className={styles.tile}>
                  <Picture item={game} sizes="10rem" />
                  <span className={styles.tileTitle}>{game.title}</span>
                </NextLink>
              ))}
            </div>
          </Post>
        )}
        <Post action={{ Icon: ImageIcon, text: "posted a photo" }} date="Dec 19" words={WORDS.image}>
          <Image
            src={PAINTING}
            alt="A Paint drawing of overlapping blue and teal shapes"
            width={1280}
            height={722}
            sizes="28rem"
            className={styles.photo}
          />
        </Post>
        <Post action={{ Icon: Link2, text: "shared a link" }} date="Dec 19" words={WORDS.link}>
          <a href="https://simonwillison.net/" className={styles.linkCard}>
            <span className={styles.cardKind}>simonwillison.net</span>
            <span className={styles.cardTitle}>Simon Willison's Weblog</span>
          </a>
        </Post>
        <Post action={{ Icon: Quote, text: "shared a quote" }} date="Dec 19" words={WORDS.quote}>
          <blockquote className={styles.quote}>
            <p>Simplicity is prerequisite for reliability.</p>
            <footer>Edsger W. Dijkstra</footer>
          </blockquote>
        </Post>
        {secondPost && (
          <Post action={{ Icon: PenLine, text: "wrote a post" }} date="Dec 18" words={WORDS.secondPost}>
            <PageCard item={secondPost} kind="Post" line={secondPost.description} />
          </Post>
        )}
        {artifact && (
          <Post action={{ Icon: Sparkles, text: "posted a gem" }} date="Dec 18" words={WORDS.artifact}>
            <PageCard item={artifact} kind="Gem" line={artifact.description} />
          </Post>
        )}
      </div>
    </PageLayout>
  );
}
