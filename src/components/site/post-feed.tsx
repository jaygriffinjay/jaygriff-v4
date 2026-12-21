import Image from "next/image";
import NextLink from "next/link";
import {
  Box,
  CornerDownRight,
  FileText,
  Gamepad2,
  Image as ImageIcon,
  Link2,
  ListChecks,
  MessageCircle,
  PenLine,
  Sparkles,
  Tag,
  Video,
} from "lucide-react";
import { formatDate } from "@/lib/dates";
import { htmlFile, leadPicture, type Asset, type ContentItem } from "@/lib/goatboat";
import { noteTagHref } from "@/lib/page-href";
import { PORTRAIT } from "@/lib/site-images";
import { cn } from "@/lib/utils";
import { dayOf } from "./home-feed";
import { HoverPreview } from "./hover-preview";
import { type GalleryItem } from "./media-gallery";
import { PostButton, PostGallery, PostLink, PostViewer, type ViewerItem } from "./post-viewer";
import { ReleaseNotes, type Release } from "./work-parts";
import styles from "./post-feed.module.css";

/** What a post on the wall is: one of my posts, a project, a set of gems (or games), a set of images and videos, a
 * link, or a note I picked to show. */
type Post =
  | { kind: "post" | "project" | "link" | "note" | "release"; items: [ContentItem] }
  | { kind: "gems" | "media"; items: ContentItem[] };

/** An entry that's a release: what it's of ("Phosphene") with its version, my words, and its notes. Only the mock
 * pages make these for now; goatboat has no releases yet. */
export type ReleaseEntry = ContentItem & { release: Release & { name: string } };

/** An entry's release, where it is one. */
const releaseOf = (item: ContentItem) => ("release" in item ? (item as ReleaseEntry).release : null);

/**
 * A comment on a post: mine, or someone's by name, on a day (never a time), and what it says. `about` is the work in
 * the post it's about, by title, where it's about one of several; `on` is the post it was left on, as a work's page
 * lists comments from its posts.
 */
export type PostComment = {
  by: "me" | string;
  day: string;
  text: string;
  about?: string;
  on?: { post: string; label: string };
  /** The replies to it, oldest first. */
  replies?: PostComment[];
};

/** How many comments there are, replies included. */
const totalOf = (comments: PostComment[]): number =>
  comments.reduce((sum, comment) => sum + 1 + totalOf(comment.replies ?? []), 0);

/** What a caller is told of a post, to find its comments by. */
export type PostInfo = { kind: Post["kind"]; key: string; titles: string[] };

const isGame = (item: ContentItem) => !!item.tags?.includes("browser-games");

// The most gems a post shows as tiles; past that the last tile says how many more and opens the viewer there
const MAX_TILES = 6;

/** My own words on an entry: a project's, from the project, else the page's. Null until I've written them. */
const wordsOf = (item: ContentItem) =>
  (item.projectCard ? item.projectCard.inMyOwnWords : item.inMyOwnWords)?.trim() || null;

/**
 * The feed's entries as posts, newest first as given. Gems from one day go in one post, as do images and videos
 * from one day, at the place of the day's first; everything else is a post of its own. Pages other than a project's
 * home (showcase notes) stand as notes.
 */
function toPosts(items: ContentItem[]): Post[] {
  const posts: Post[] = [];
  const groups = new Map<string, ContentItem[]>();
  for (const item of items) {
    const grouped = item.type === "artifact" ? "gems" : item.type === "image" ? "media" : null;
    if (grouped) {
      const key = `${dayOf(item)}:${grouped}`;
      const group = groups.get(key);
      if (group) group.push(item);
      else {
        const fresh = [item];
        groups.set(key, fresh);
        posts.push({ kind: grouped, items: fresh });
      }
      continue;
    }
    const kind = releaseOf(item)
      ? "release"
      : item.projectCard
        ? "project"
        : item.type === "post"
          ? "post"
          : item.type === "link"
            ? "link"
            : "note";
    posts.push({ kind, items: [item] });
  }
  return posts;
}

/** A set's count and noun: "a game", "6 games". */
const counted = (count: number, one: string, many: string, article = "a") =>
  count === 1 ? `${article} ${one}` : `${count} ${many}`;

/** The pictures and videos of a day's image posts, in order, for the gallery. */
function mediaOf(items: ContentItem[]): GalleryItem[] {
  const files = items.flatMap((item) => {
    const own = [...item.assets.hero, ...item.assets.gallery];
    return own.length ? own : item.assets.thumbnail ? [item.assets.thumbnail] : [];
  });
  return files
    .filter((file): file is Asset & { kind: "image" | "video" } => file.kind === "image" || file.kind === "video")
    .map((file) => ({
      kind: file.kind,
      src: file.url,
      alt: file.alt ?? "",
      caption: file.caption ?? undefined,
      width: file.width ?? undefined,
      height: file.height ?? undefined,
      poster: file.posterUrl ?? undefined,
    }));
}

/** What a post says I did, with its icon. */
function actionOf(post: Post, media: GalleryItem[]) {
  switch (post.kind) {
    case "post":
      return { Icon: PenLine, text: "wrote a post" };
    case "project":
      return { Icon: Box, text: "started a project" };
    case "link":
      return { Icon: Link2, text: "shared a link" };
    case "note":
      return { Icon: FileText, text: "published a note" };
    case "release": {
      const release = releaseOf(post.items[0])!;
      return { Icon: Tag, text: `released ${release.name} ${release.version}` };
    }
    case "gems": {
      const games = post.items.every(isGame);
      return games
        ? { Icon: Gamepad2, text: `posted ${counted(post.items.length, "game", "games")}` }
        : { Icon: Sparkles, text: `posted ${counted(post.items.length, "gem", "gems")}` };
    }
    case "media": {
      const videos = media.filter((m) => m.kind === "video").length;
      if (videos === media.length)
        return { Icon: Video, text: `posted ${counted(Math.max(videos, 1), "video", "videos")}` };
      if (videos === 0) return { Icon: ImageIcon, text: `posted ${counted(media.length || 1, "image", "images", "an")}` };
      return { Icon: ImageIcon, text: `posted ${media.length} images and videos` };
    }
  }
}

/** Every thing of a post's kind, newest first, and what to call it ("posted 6 games" leads to /games, "All games").
 * Images and videos have no such page yet. */
function allOf(post: Post): { href: string; label: string } | null {
  switch (post.kind) {
    case "post":
      return { href: "/posts", label: "All posts" };
    case "project":
      return { href: "/projects", label: "All projects" };
    case "link":
      return { href: "/links", label: "All links" };
    case "note":
      return { href: "/notes", label: "All notes" };
    case "release":
      // a release's entry is at the page of what it's of, whose Releases tab lists them all
      return { href: `${post.items[0].path}#releases`, label: "All releases" };
    case "gems":
      return post.items.every(isGame) ? { href: "/games", label: "All games" } : { href: "/gems", label: "All gems" };
    case "media":
      return null;
  }
}

// Jay is in Central time, as the dates on the wall are
const TIME_ZONE = "America/Chicago";

/**
 * A post's key in the address, for its viewer: a set by its day and kind ("2026-12-06-games"), anything else by its
 * kind and its page's slug ("project-runeshift").
 */
function keyOf(post: Post) {
  const [first] = post.items;
  if (post.kind === "gems" || post.kind === "media") {
    const day = first.publishedAt
      ? new Date(first.publishedAt).toLocaleDateString("en-CA", { timeZone: TIME_ZONE })
      : first.id;
    return `${day}-${post.items.every(isGame) ? "games" : post.kind}`;
  }
  // a release by what it's of and its version ("release-phosphene-0.2"), as several share one page
  const release = releaseOf(first);
  if (release) return `release-${release.name.toLowerCase().replace(/\W+/g, "-")}-${release.version}`;
  return `${post.kind}-${first.path.split("/").filter(Boolean).at(-1) ?? first.id}`;
}

// What going on to a page is called, in its viewer
const GO = { post: "Read the post", project: "Open the project", note: "Read the note" };

/** The things a post holds, as its viewer shows them. */
function viewerItemsOf(post: Post, media: GalleryItem[]): ViewerItem[] {
  const [first] = post.items;
  switch (post.kind) {
    case "release": {
      const release = releaseOf(first)!;
      return [
        {
          kind: "release",
          id: first.id,
          title: `${release.name} ${release.version}`,
          notes: <ReleaseNotes release={release} />,
        },
      ];
    }
    case "gems":
      return post.items.map((item) => ({
        kind: "gem",
        id: item.id,
        path: item.path,
        title: item.title,
        description: item.description,
        tags: item.tags ?? [],
        src: htmlFile(item.assets)?.url ?? null,
        picture: leadPicture(item.assets)?.url ?? null,
      }));
    case "media":
      return media.map((one, i) => ({ kind: "media", id: `${one.src}-${i}`, media: one }));
    case "link": {
      const url = first.link?.targetUrl ?? first.path;
      return [
        {
          kind: "link",
          id: first.id,
          url,
          host: hostOf(url),
          title: first.link?.targetTitle ?? first.title,
          picture: leadPicture(first.assets)?.url ?? null,
        },
      ];
    }
    default:
      return [
        {
          kind: "page",
          id: first.id,
          path: first.path,
          title: first.title,
          description: lineOf(first),
          tags: first.tags ?? [],
          picture: leadPicture(first.assets)?.url ?? null,
          go: GO[post.kind],
        },
      ];
  }
}

/** Where a link goes, by its site's name: "simonwillison.net". Null for a path on this site. */
const hostOf = (url: string) => (/^https?:/.test(url) ? new URL(url).hostname.replace(/^www\./, "") : null);

/** A page's line about itself: a project's tagline, else its description. */
const lineOf = (item: ContentItem) => item.projectCard?.tagline ?? item.description;

/** Where a tag leads: a gem's to /gems filtered by it, anything else's to the notes tag page. */
const tagHref = (item: ContentItem, tag: string) =>
  item.type === "artifact" ? `/gems?tag=${encodeURIComponent(tag)}` : noteTagHref(tag);

/**
 * A page attached to a post, as a card like the ones on /gems: its whole picture, then its title and its line about
 * itself, then its tags. The picture opens the post (and a gem's plays its preview video on hover, as on /gems); the
 * title goes straight to the page.
 */
function PageCard({ item, post }: { item: ContentItem; post: string }) {
  const image = leadPicture(item.assets);
  const preview = item.assets.preview?.url;
  const cover = image ? (
    <PostButton post={post} label={`Open ${item.title}`} className={styles.coverButton}>
      <Image
        src={image.url}
        alt=""
        width={1280}
        height={720}
        sizes="36rem"
        unoptimized={image.url.startsWith("/") || image.url.endsWith(".svg")}
        className={styles.cover}
      />
    </PostButton>
  ) : null;
  const line = lineOf(item);
  return (
    <div className={styles.card}>
      {preview && cover ? <HoverPreview src={preview}>{cover}</HoverPreview> : cover}
      <div className={styles.cardBody}>
        <NextLink href={item.path} className={styles.cardLink}>
          <span className={styles.cardTitle}>{item.title}</span>
          {line && <span className={styles.cardLine}>{line}</span>}
        </NextLink>
        {/* outside the link above, since a link can't hold links: each tag leads to its pages */}
        {item.tags && item.tags.length > 0 && (
          <div className={styles.cardTags}>
            {item.tags.map((tag) => (
              <NextLink key={tag} href={tagHref(item, tag)} className={styles.cardTag}>
                {tag}
              </NextLink>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/** What's attached to a post: the thing itself, opening the post where it can. */
function Attachment({ post, media, postKey }: { post: Post; media: GalleryItem[]; postKey: string }) {
  const [first] = post.items;
  switch (post.kind) {
    case "link": {
      // the card goes where the link does: that's why it's clicked. The post opens from its date or its comments
      const url = first.link?.targetUrl ?? first.path;
      const host = hostOf(url);
      // the linked page's own picture, where it has one, across the top of the card, as a link preview
      const picture = leadPicture(first.assets);
      return (
        <a href={url} className={styles.linkCard}>
          {picture && (
            <Image
              src={picture.url}
              alt=""
              width={1280}
              height={720}
              sizes="36rem"
              unoptimized={picture.url.startsWith("/") || picture.url.endsWith(".svg")}
              className={styles.linkPicture}
            />
          )}
          <span className={styles.linkText}>
            {host && <span className={styles.cardKind}>{host}</span>}
            <span className={styles.cardTitle}>{first.link?.targetTitle ?? first.title}</span>
          </span>
        </a>
      );
    }
    case "gems":
      // one gem as a card; several as a grid of their pictures, as several photos in one post, each opening the
      // post at it
      if (post.items.length === 1) return <PageCard item={first} post={postKey} />;
      return (
        <div className={styles.tiles}>
          {post.items.slice(0, MAX_TILES).map((item, i) => {
            // the last tile shown, when there are more than fit, says how many more, over its picture
            const more = i === MAX_TILES - 1 ? post.items.length - MAX_TILES : 0;
            const image = leadPicture(item.assets);
            return (
              <PostButton
                key={item.id}
                post={postKey}
                item={i}
                label={more > 0 ? `${item.title} and ${more} more` : item.title}
                className={styles.tile}
              >
                {image && (
                  <Image
                    src={image.url}
                    alt=""
                    width={1280}
                    height={720}
                    sizes="12rem"
                    unoptimized={image.url.startsWith("/") || image.url.endsWith(".svg")}
                    className={styles.tilePicture}
                  />
                )}
                {more > 0 ? (
                  <span className={styles.more}>+{more + 1}</span>
                ) : (
                  <span className={styles.tileTitle}>{item.title}</span>
                )}
              </PostButton>
            );
          })}
        </div>
      );
    case "media":
      return media.length ? <PostGallery post={postKey} items={media} className={styles.gallery} /> : null;
    default:
      return <PageCard item={first} post={postKey} />;
  }
}

/**
 * A post's head: my face down the left, then my name, what I did and the day, and my words if I've written some, with
 * whatever's attached under them. What I did leads to everything of its kind; the day opens the post. As an `article`
 * on the wall; as a plain block at the top of a viewer's side (`inViewer`).
 */
function PostHead({
  post,
  postKey,
  media,
  inViewer,
  children,
}: {
  post: Post;
  postKey: string;
  media: GalleryItem[];
  inViewer?: boolean;
  children?: React.ReactNode;
}) {
  const { Icon, text } = actionOf(post, media);
  // a set's words are the first of its pages' that has some
  const words = post.items.map(wordsOf).find(Boolean) ?? null;
  const date = post.items[0].publishedAt;
  const all = allOf(post);
  const action = (
    <>
      <Icon aria-hidden className={styles.actionIcon} />
      {text}
    </>
  );
  const Root = inViewer ? "div" : "article";
  return (
    <Root className={styles.post} data-words={words ? "" : undefined} data-place={inViewer ? "viewer" : undefined}>
      <Image src={PORTRAIT} alt="" width={80} height={80} className={styles.avatar} />
      <div className={styles.body}>
        <div className={styles.byline}>
          <span className={styles.name}>Jay Griffin</span>
          {all ? (
            <NextLink href={all.href} className={cn(styles.action, styles.bylineLink)}>
              {action}
            </NextLink>
          ) : (
            <span className={styles.action}>{action}</span>
          )}
          {date && (
            <span className={styles.date}>
              ·{" "}
              <PostLink post={postKey} className={styles.bylineLink}>
                {formatDate(date)}
              </PostLink>
            </span>
          )}
        </div>
        {words && <p className={styles.words}>{words}</p>}
        {children}
      </div>
    </Root>
  );
}

/**
 * Comments, oldest first: each with its writer's face, name and day, the work it's about where it says, and the post
 * it was left on where it says (a link that opens that post), then what it says; then its replies, each branching
 * off it with a small arrow under its face, as subprojects do off a project.
 */
export function CommentList({
  comments,
  replies,
  className,
}: {
  comments: PostComment[];
  /** These are replies to a comment: each gets its arrow. */
  replies?: boolean;
  className?: string;
}) {
  return (
    <ol className={cn(replies ? styles.replies : styles.commentList, className)}>
      {comments.map((comment, i) => (
        <li key={i} className={styles.comment}>
          {replies && <CornerDownRight aria-hidden className={styles.commentBranch} />}
          {comment.by === "me" ? (
            <Image src={PORTRAIT} alt="" width={64} height={64} className={styles.commentAvatar} />
          ) : (
            <span className={styles.commentInitial} aria-hidden>
              {comment.by.charAt(0)}
            </span>
          )}
          <div className={styles.commentBody}>
            <div className={styles.commentByline}>
              <span className={styles.commentName}>{comment.by === "me" ? "Jay Griffin" : comment.by}</span>
              <span className={styles.commentDay}>{comment.day}</span>
              {comment.about && <span className={styles.commentAbout}>on {comment.about}</span>}
            </div>
            <p className={styles.commentText}>{comment.text}</p>
            {comment.on && (
              <PostLink post={comment.on.post} className={styles.commentOn}>
                {comment.on.label}
              </PostLink>
            )}
          </div>
          {comment.replies?.length ? <CommentList comments={comment.replies} replies /> : null}
        </li>
      ))}
    </ol>
  );
}

/** A post's comments, in its viewer: each with its writer's face, name and day; then where you'd write one. Mocked
 * for now: nothing is sent. */
function Comments({ comments }: { comments: PostComment[] }) {
  return (
    <section className={styles.comments} aria-label="Comments">
      <h2 className={styles.commentsHeading}>
        Comments
        {comments.length > 0 && <span className={styles.commentsCount}>{totalOf(comments)}</span>}
      </h2>
      {comments.length > 0 ? (
        <CommentList comments={comments} />
      ) : (
        <p className={styles.noComments}>No comments yet.</p>
      )}
      <div className={styles.composer}>
        <span className={styles.composerAvatar} aria-hidden />
        <input
          type="text"
          className={styles.composerInput}
          placeholder="Write a comment…"
          aria-label="Write a comment"
          readOnly
        />
      </div>
    </section>
  );
}

/** A release's line on the wall: how many things are new and fixed ("1 new · 2 fixed"), opening its notes. */
function ReleaseLine({ release, postKey }: { release: Release; postKey: string }) {
  const parts = [
    release.added.length > 0 && `${release.added.length} new`,
    release.fixed.length > 0 && `${release.fixed.length} fixed`,
  ].filter(Boolean);
  return (
    <PostButton post={postKey} className={styles.releaseLine}>
      <ListChecks aria-hidden className={styles.releaseIcon} />
      {parts.join(" · ") || "Release notes"}
    </PostButton>
  );
}

// The most pictures a compact post shows
const MAX_THUMBS = 4;

/**
 * A compact post's things: a row of small pictures, each opening the post at it, the last saying how many more where
 * there are more than fit. Nothing where none of its things has a picture.
 */
function Thumbs({ items, postKey }: { items: ViewerItem[]; postKey: string }) {
  const pictured = items
    .map((item, i) => ({
      i,
      src:
        item.kind === "media"
          ? item.media.kind === "video"
            ? item.media.poster
            : item.media.src
          : item.kind === "release"
            ? null
            : item.picture,
    }))
    .filter((one): one is { i: number; src: string } => !!one.src);
  if (!pictured.length) return null;
  return (
    <div className={styles.thumbs}>
      {pictured.slice(0, MAX_THUMBS).map(({ i, src }, n) => {
        const more = n === MAX_THUMBS - 1 ? pictured.length - MAX_THUMBS : 0;
        return (
          <PostButton key={i} post={postKey} item={i} label={`Open item ${i + 1}`} className={styles.thumb}>
            <Image
              src={src}
              alt=""
              width={320}
              height={180}
              sizes="6rem"
              unoptimized={src.startsWith("/") || src.endsWith(".svg")}
              className={styles.thumbPicture}
            />
            {more > 0 && <span className={styles.thumbMore}>+{more + 1}</span>}
          </PostButton>
        );
      })}
    </div>
  );
}

/** One post on the wall: its head (my face, what I did, the day, my words), the thing attached under it (or, compact,
 * small pictures of it), and a line for its comments; and its viewer, which opens over the page. Without my words it's
 * the line and the thing alone. */
function WallPost({
  post,
  postKey,
  comments,
  compact,
  threaded,
}: {
  post: Post;
  postKey: string;
  comments: PostComment[];
  compact?: boolean;
  threaded?: boolean;
}) {
  const media = post.kind === "media" ? mediaOf(post.items) : [];
  const all = allOf(post);
  const items = viewerItemsOf(post, media);
  return (
    <PostHead post={post} postKey={postKey} media={media}>
      {post.kind === "release" ? (
        // a release has no picture: how much changed, which opens its notes
        <ReleaseLine release={releaseOf(post.items[0])!} postKey={postKey} />
      ) : compact ? (
        <Thumbs items={items} postKey={postKey} />
      ) : (
        <Attachment post={post} media={media} postKey={postKey} />
      )}
      {/* threaded: its comments under it, then where you'd write one, which opens the post (mocked: nothing is sent) */}
      {threaded && comments.length > 0 && <CommentList comments={comments} className={styles.thread} />}
      {threaded && (
        <PostButton post={postKey} className={styles.commentsLine}>
          <MessageCircle aria-hidden className={styles.commentsIcon} />
          {comments.length > 0 ? "Reply" : "Comment"}
        </PostButton>
      )}
      {/* only where there are comments: the post itself still opens from its picture or its date */}
      {!threaded && comments.length > 0 && (
        <PostButton post={postKey} className={styles.commentsLine}>
          <MessageCircle aria-hidden className={styles.commentsIcon} />
          {counted(totalOf(comments), "comment", "comments", "1")}
        </PostButton>
      )}
      <PostViewer
        post={postKey}
        items={items}
        about={<PostHead post={post} postKey={postKey} media={media} inViewer />}
        comments={<Comments comments={comments} />}
        allHref={all?.href}
        allLabel={all?.label}
      />
    </PostHead>
  );
}

/**
 * The home feed as a wall of posts: each one me doing something (wrote a post, started a project, posted six games,
 * shared a link), said plainly, with my own words as its text where I've written them and the thing attached under
 * them. Clicking a post opens it (PostViewer): the thing large, the post beside it, and its comments. Takes the home
 * feed's "cool" items: posts, projects, gems, images, links and showcase notes, never the notes that pile up as I work
 * (/notes/post-feed). `commentsFor` gives a post's comments (mocked, for now).
 *
 * `compact` shows each post's things as a row of small pictures rather than whole: for a work's own page, where the
 * work is already shown. `scope` goes before each post's key in the address, for a page that shows one post in two
 * places (two tabs), so only one viewer opens. `threaded` shows each post's comments under it, as a discussion, rather
 * than a line counting them.
 */
export function PostFeed({
  items,
  commentsFor,
  compact,
  threaded,
  scope,
  className,
}: {
  items: ContentItem[];
  commentsFor?: (post: PostInfo) => PostComment[];
  compact?: boolean;
  threaded?: boolean;
  scope?: string;
  className?: string;
}) {
  return (
    <div className={cn(styles.wall, className)} data-compact={compact ? "" : undefined}>
      {toPosts(items).map((post) => (
        <WallPost
          key={post.items[0].id}
          post={post}
          postKey={scope ? `${scope}-${keyOf(post)}` : keyOf(post)}
          compact={compact}
          threaded={threaded}
          comments={commentsFor?.({ kind: post.kind, key: keyOf(post), titles: post.items.map((i) => i.title) }) ?? []}
        />
      ))}
    </div>
  );
}
