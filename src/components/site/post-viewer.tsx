"use client";

import { Dialog } from "@base-ui/react/dialog";
import Image from "next/image";
import NextLink from "next/link";
import { ArrowRight, ChevronLeftIcon, ChevronRightIcon, ExternalLink, XIcon } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { noteTagHref } from "@/lib/page-href";
import { cn } from "@/lib/utils";
import { Artifact } from "./artifact";
import { Lightbox } from "./lightbox";
import { type GalleryItem, MediaGallery } from "./media-gallery";
import { MediaPlayer } from "./media-player";
import styles from "./post-viewer.module.css";

/**
 * One thing a post holds, as its viewer shows it:
 * - a gem, playing in a frame;
 * - a picture or a video;
 * - a page (a project, a written post, a note): its picture, and a way on to it;
 * - a shared link: where it goes, and a way out to it.
 */
export type ViewerItem =
  | {
      kind: "gem";
      id: string;
      path: string;
      title: string;
      description: string | null;
      tags: string[];
      /** Its HTML file, to play; null for a gem without one, which shows its picture instead. */
      src: string | null;
      picture: string | null;
    }
  | { kind: "media"; id: string; media: GalleryItem }
  | {
      kind: "page";
      id: string;
      path: string;
      title: string;
      description: string | null;
      tags: string[];
      picture: string | null;
      /** What going on to the page is called: "Read the post", "Open the project". */
      go: string;
    }
  | { kind: "link"; id: string; url: string; host: string | null; title: string; picture: string | null }
  /** A release: its name and version as its title, and its notes (what's new and what's fixed), drawn by the caller. */
  | { kind: "release"; id: string; title: string; notes: React.ReactNode };

// Told when a viewer's place in the address changes here, since pushState and replaceState send no event of their own
const MOVED = "jaygriff:post-moved";

/** The address's search, and a way to hear it change: by the back and forward buttons, or by a viewer here. */
const address = {
  subscribe(listener: () => void) {
    window.addEventListener("popstate", listener);
    window.addEventListener(MOVED, listener);
    return () => {
      window.removeEventListener("popstate", listener);
      window.removeEventListener(MOVED, listener);
    };
  },
  get: () => location.search,
  // the server renders every post closed
  server: () => "",
};

/** The address with a post open at one of its items, or with none open. */
function addressFor(post: string | null, item = 0) {
  const url = new URL(location.href);
  url.searchParams.delete("post");
  url.searchParams.delete("item");
  if (post) {
    url.searchParams.set("post", post);
    if (item > 0) url.searchParams.set("item", String(item));
  }
  return url;
}

// Whether the open viewer was opened here, as a new entry in the history: closing then goes back, rather than leaving
// an entry with it open behind the page. Opened from the address (a link, a reload), closing replaces it instead
let openedHere = false;

/**
 * Opens a post in its viewer, from anywhere on the page: a new entry in the history, so the back button closes it.
 * Next.js keeps its router in step with a pushState of the page's own.
 */
export function openPost(post: string, item = 0) {
  openedHere = true;
  history.pushState(null, "", addressFor(post, item));
  window.dispatchEvent(new Event(MOVED));
}

/** Moves the open viewer to another item, in place: back still closes it, rather than stepping back through items. */
function moveTo(post: string, item: number) {
  history.replaceState(null, "", addressFor(post, item));
  window.dispatchEvent(new Event(MOVED));
}

/** Closes the open viewer. */
function closePost() {
  if (openedHere) history.back();
  else {
    history.replaceState(null, "", addressFor(null));
    window.dispatchEvent(new Event(MOVED));
  }
  openedHere = false;
}

/**
 * A link to a post's viewer, for its date: a real link to the post's address (so it can be copied, or opened in a new
 * tab, where the viewer opens on load), opened in place on a plain click.
 */
export function PostLink({ post, className, children }: { post: string; className?: string; children: React.ReactNode }) {
  return (
    <a
      href={`?post=${encodeURIComponent(post)}`}
      className={className}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();
        openPost(post);
      }}
    >
      {children}
    </a>
  );
}

/** A button that opens a post's viewer at one of its items: a picture on the wall, a tile, the comments line. */
export function PostButton({
  post,
  item = 0,
  label,
  className,
  children,
}: {
  post: string;
  item?: number;
  /** What it opens, for a screen reader, when its content doesn't say. */
  label?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button type="button" className={className} aria-label={label} onClick={() => openPost(post, item)}>
      {children}
    </button>
  );
}

/** A post's pictures and videos as the site's gallery, each opening the post's viewer at it. */
export function PostGallery({ post, items, className }: { post: string; items: GalleryItem[]; className?: string }) {
  return <MediaGallery items={items} onOpen={(i) => openPost(post, i)} className={className} />;
}

/** A picture, 16:9 unless its size is known, drawn as its class says. */
function Picture({
  src,
  sizes,
  width = 1280,
  height = 720,
  alt = "",
  className,
}: {
  src: string;
  sizes: string;
  width?: number;
  height?: number;
  alt?: string;
  className?: string;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      unoptimized={src.startsWith("/") || src.endsWith(".svg")}
      className={className}
    />
  );
}

/** An item's picture for the strip. */
const thumbOf = (item: ViewerItem) =>
  item.kind === "media"
    ? item.media.kind === "video"
      ? item.media.poster
      : item.media.src
    : item.kind === "release"
      ? null
      : item.picture;

/**
 * A post opened: over the whole window, the thing it holds large in the stage (a game playing, a picture, a page's
 * picture with the way on to it, a link's card), the post itself beside it (my face, what I did and when, my words),
 * the item's own details and the post's comments under that, and, for a post of several things, all of them in a strip
 * under the stage. On a phone it's one column: the stage, the strip, then the rest.
 *
 * It opens when the address names its post (?post=…&item=…), so a link opens it, the back button closes it, and it can
 * be shared. ← and → move between items, unless a game has focus, which keeps its keys; Escape or the × closes it.
 * What makes the thing larger still: for a game, a Fullscreen button under the stage; for a picture, a click on it,
 * which opens the lightbox, where it zooms.
 *
 * Its own dialog rather than Panel, as the Lightbox is: a game needs the whole window, which a drawer on a phone would
 * cut short. A Base UI dialog keeps focus in it, locks the page's scroll and gives focus back on close.
 */
export function PostViewer({
  post,
  items,
  about,
  comments,
  allHref,
  allLabel,
}: {
  /** The post's key in the address, unique on the page. */
  post: string;
  items: ViewerItem[];
  /** The post itself, at the top of the side: my face, what I did and when, my words. */
  about: React.ReactNode;
  /** The post's comments, under the item's details. */
  comments?: React.ReactNode;
  /** Every thing of the post's kind, and what to call it: /games, "All games". */
  allHref?: string | null;
  allLabel?: string;
}) {
  const search = useSyncExternalStore(address.subscribe, address.get, address.server);
  const params = new URLSearchParams(search);
  const asked = Number(params.get("item") ?? 0);
  const at =
    params.get("post") === post ? (Number.isInteger(asked) && asked >= 0 && asked < items.length ? asked : 0) : null;
  const item = at !== null ? items[at] : null;

  const popup = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  // whether a gem's frame is expanded over the whole screen, when the arrows don't move between items
  const [expanded, setExpanded] = useState(false);
  // the post's pictures and videos (or a page's picture), for the lightbox, and which of them it has open
  const media = items.flatMap((one) => lightboxOf(one) ?? []);
  const [enlarged, setEnlarged] = useState<number | null>(null);

  // ← and → move between items; not while the lightbox is open (it has its own) or a gem is expanded, nor while a game
  // has focus (a frame's keys stay in the frame). Caught on the way down, as the Lightbox does, since the dialog keeps keys from the window
  useEffect(() => {
    if (at === null || enlarged !== null || expanded) return;
    const key = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft" && at > 0) moveTo(post, at - 1);
      if (event.key === "ArrowRight" && at < items.length - 1) moveTo(post, at + 1);
    };
    window.addEventListener("keydown", key, { capture: true });
    return () => window.removeEventListener("keydown", key, { capture: true });
  }, [at, enlarged, expanded, items.length, post]);

  // the strip keeps the item showing in view, as the arrows move along it
  useEffect(() => {
    if (at === null) return;
    strip.current?.children[at]?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }, [at]);

  // the item showing, in the lightbox: its place among the items it can show
  const enlarge = () => {
    if (at !== null) setEnlarged(items.slice(0, at).filter(lightboxOf).length);
  };

  return (
    <Dialog.Root
      open={item !== null}
      onOpenChange={(open, details) => {
        if (open) return;
        // an Escape a gem's expanded frame took to minimize itself leaves the post open
        if (details.reason === "escape-key" && details.event.defaultPrevented) return details.cancel();
        setExpanded(false);
        closePost();
      }}
    >
      <Dialog.Portal>
        <Dialog.Popup ref={popup} className={styles.popup} aria-label="Post" initialFocus={popup}>
          {item && at !== null && (
            <>
              <div className={styles.stage} data-kind={item.kind}>
                <Stage item={item} onEnlarge={enlarge} onExpandedChange={setExpanded} />
              </div>

              {/* only with something in it: a post of one picture is the picture alone, as a photo is */}
              {(items.length > 1 || item.kind === "link") && (
                <div className={styles.toolbar}>
                  {/* the post's things, with previous and next at its ends: down here, not over the stage's sides,
                      where they'd cover the edges of a game */}
                  {items.length > 1 && (
                    <>
                      <button
                        type="button"
                        className={styles.step}
                        aria-label="Previous"
                        disabled={at === 0}
                        onClick={() => moveTo(post, at - 1)}
                      >
                        <ChevronLeftIcon aria-hidden />
                      </button>
                      <div ref={strip} className={styles.strip}>
                        {items.map((one, i) => {
                          const thumb = thumbOf(one);
                          return (
                            <button
                              key={one.id}
                              type="button"
                              className={styles.thumb}
                              aria-label={one.kind === "media" ? one.media.alt || `Item ${i + 1}` : one.title}
                              aria-current={i === at ? "true" : undefined}
                              onClick={() => moveTo(post, i)}
                            >
                              {thumb && <Picture src={thumb} sizes="8rem" className={styles.thumbPicture} />}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        className={styles.step}
                        aria-label="Next"
                        disabled={at === items.length - 1}
                        onClick={() => moveTo(post, at + 1)}
                      >
                        <ChevronRightIcon aria-hidden />
                      </button>
                    </>
                  )}
                  <Larger item={item} />
                </div>
              )}

              <aside className={styles.side}>
                {/* a page's way on, first: the post shows its picture, the page is the thing itself */}
                {item.kind === "page" && (
                  <NextLink href={item.path} className={styles.go}>
                    {item.go}
                    <ArrowRight aria-hidden />
                  </NextLink>
                )}
                <div className={styles.about}>{about}</div>
                <Details item={item} at={at} count={items.length} allHref={allHref} allLabel={allLabel} />
                {comments && <div className={styles.comments}>{comments}</div>}
              </aside>

              <Dialog.Close className={styles.close} aria-label="Close">
                <XIcon aria-hidden />
              </Dialog.Close>

              {media.length > 0 && <Lightbox items={media} index={enlarged} onClose={() => setEnlarged(null)} />}
            </>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** The thing itself, large: a gem in its frame, a picture (which enlarges on a click), a video, a page's picture, or a
 * link's card. `onExpandedChange` hears a gem's frame go fullscreen and back. */
function Stage({
  item,
  onEnlarge,
  onExpandedChange,
}: {
  item: ViewerItem;
  onEnlarge: () => void;
  onExpandedChange: (expanded: boolean) => void;
}) {
  switch (item.kind) {
    case "gem":
      // the artifact's own frame and dock (name, restart, fullscreen, what it is), filling the stage; a new one for
      // each gem, so it loads afresh. A gem without a file shows its picture
      return item.src ? (
        <Artifact
          key={item.id}
          src={item.src}
          title={item.title}
          description={item.description}
          href={item.path}
          fill
          onExpandedChange={onExpandedChange}
        />
      ) : item.picture ? (
        <Picture src={item.picture} sizes="(min-width: 56rem) 70vw, 100vw" className={styles.picture} />
      ) : null;
    case "media": {
      const { media } = item;
      return media.kind === "video" ? (
        <MediaPlayer
          key={item.id}
          src={media.src}
          poster={media.poster}
          width={media.width}
          height={media.height}
          label={media.alt || undefined}
          className={styles.video}
        />
      ) : (
        <button type="button" className={styles.enlargeArea} onClick={onEnlarge} aria-label="Enlarge">
          <Picture
            src={media.src}
            alt={media.alt}
            width={media.width}
            height={media.height}
            sizes="(min-width: 56rem) 70vw, 100vw"
            className={styles.picture}
          />
        </button>
      );
    }
    case "page":
      // its picture, as a photo is: whole, and into the lightbox on a click
      return item.picture ? (
        <button type="button" className={styles.enlargeArea} onClick={onEnlarge} aria-label="Enlarge">
          <Picture src={item.picture} sizes="(min-width: 56rem) 70vw, 100vw" className={styles.picture} />
        </button>
      ) : (
        <span className={styles.standIn}>{item.title}</span>
      );
    case "link":
      return (
        <a href={item.url} className={styles.linkCard}>
          {item.picture && <Picture src={item.picture} sizes="32rem" className={styles.linkPicture} />}
          <span className={styles.linkText}>
            {item.host && <span className={styles.linkHost}>{item.host}</span>}
            <span className={styles.linkTitle}>{item.title}</span>
          </span>
        </a>
      );
    case "release":
      // its name and version over its notes, as a page to read, scrolling in the stage when they're long
      return (
        <div className={styles.notes}>
          <span className={styles.notesTitle}>{item.title}</span>
          {item.notes}
        </div>
      );
  }
}

/** Under the stage, at the right, for a link: the way out to where it goes. A page's way on is at the top of the side;
 * a gem's frame has its own dock; a picture opens the lightbox from a click on it. */
function Larger({ item }: { item: ViewerItem }) {
  if (item.kind !== "link") return null;
  return (
    <a href={item.url} className={cn(styles.action, styles.primary)}>
      {item.host ? `Visit ${item.host}` : "Visit"}
      <ExternalLink aria-hidden />
    </a>
  );
}

/** What the lightbox can show of an item: a picture or video of the post's own, or a page's picture. */
const lightboxOf = (item: ViewerItem): GalleryItem | null =>
  item.kind === "media"
    ? item.media
    : item.kind === "page" && item.picture
      ? { kind: "image", src: item.picture, alt: "" }
      : null;

/** The item showing: where it is in the post, its name, its words, its tags, and links on. */
function Details({
  item,
  at,
  count,
  allHref,
  allLabel,
}: {
  item: ViewerItem;
  at: number;
  count: number;
  allHref?: string | null;
  allLabel?: string;
}) {
  const title = item.kind === "media" ? null : item.title;
  const words =
    item.kind === "media" ? item.media.caption : item.kind === "gem" || item.kind === "page" ? item.description : null;
  const tags = item.kind === "gem" || item.kind === "page" ? item.tags : [];
  const tagHref = (tag: string) =>
    item.kind === "gem" ? `/gems?tag=${encodeURIComponent(tag)}` : noteTagHref(tag);
  const own = item.kind === "gem" ? item.path : null;
  return (
    <div className={styles.details}>
      {count > 1 && (
        <span className={styles.count}>
          {at + 1} of {count}
        </span>
      )}
      {title && <Dialog.Title className={styles.title}>{title}</Dialog.Title>}
      {words && <p className={styles.description}>{words}</p>}
      {tags.length > 0 && (
        <div className={styles.tags}>
          {tags.map((tag) => (
            <NextLink key={tag} href={tagHref(tag)} className={styles.tag}>
              {tag}
            </NextLink>
          ))}
        </div>
      )}
      {(own || allHref) && (
        <div className={styles.links}>
          {own && (
            <NextLink href={own} className={styles.link}>
              Its page
            </NextLink>
          )}
          {allHref && allLabel && (
            <NextLink href={allHref} className={styles.link}>
              {allLabel}
            </NextLink>
          )}
        </div>
      )}
    </div>
  );
}
