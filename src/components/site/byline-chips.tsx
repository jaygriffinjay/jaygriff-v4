"use client";

import NextLink from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { InfoIcon, TagsIcon } from "lucide-react";
import { CapsLabel } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { isDrag, slideToFit, STAY_PUT, useCloseOnScroll } from "@/hooks/use-steady-popover";
import { formatDate, sameDay } from "@/lib/dates";
import type { ContentItem } from "@/lib/goatboat";
import { noteTagHref } from "@/lib/page-href";
import type { RelatedNote } from "@/lib/related";
import { scrollBox } from "@/lib/scroll-box";
import { cn } from "@/lib/utils";
import { DotIcon } from "./dot-icon";
import { NavPanel } from "./nav-panel";
import styles from "./byline-chips.module.css";

export type BylineItem = Pick<
  ContentItem,
  "path" | "title" | "type" | "authors" | "authorship" | "authorshipNote" | "publishedAt" | "revisedAt" | "updatedAt" | "tags" | "source" | "file"
>;

// Pages with no authors listed are mine
const DEFAULT_AUTHOR = "Jay Griffin";

// Empty authorship means not stated, and shows no label
const authorshipLabel: Record<NonNullable<ContentItem["authorship"]>, string> = {
  human: "Human-written",
  "ai-assisted": "AI-assisted",
  "ai-generated": "AI-generated",
};

// DRAFT COPY, to rewrite in Jay's own words: what every note, post or artifact says about how it was made
type Kind = "note" | "post" | "artifact";
// Where each points onward is a word in its own text, linked, not a button after it
const kindCopy: Record<Kind, React.ReactNode> = {
  note: (
    <>
      These notes are internal notes that I maintain for building software. They can be anything that I find myself
      wanting to keep and organize, including completely AI-generated content. I try to mark what each thing is though.
      If you want to read my writing, that's what my{" "}
      <NextLink href="/posts" className={styles.textLink}>
        posts
      </NextLink>{" "}
      are.
    </>
  ),
  post: (
    <>
      Posts are my hand-written articles. Everything else goes in my{" "}
      <NextLink href="/notes" className={styles.textLink}>
        notes
      </NextLink>
      .
    </>
  ),
  artifact: (
    <>
      <NextLink href="/gems" className={styles.textLink}>
        Artifacts
      </NextLink>{" "}
      are small interactive things, each one a single page of its own. Like my notes, they can be made with a lot of help
      from AI. I try to mark what each thing is though.
    </>
  ),
};

// Which copy a page gets: its own kind's where it has one, a note's otherwise
const kindOf = (item: BylineItem): Kind => (item.type === "post" || item.type === "artifact" ? item.type : "note");

const authorsOf = (item: BylineItem) => (item.authors?.length ? item.authors : [DEFAULT_AUTHOR]).join(", ");
// A real revision: goatboat's revisedAt, set by hand, and only when it's a different day from publishing
const updatedOf = (item: BylineItem) =>
  item.revisedAt && !(item.publishedAt && sameDay(item.revisedAt, item.publishedAt)) ? item.revisedAt : null;

/**
 * A chip that opens its popover on click (or a tap, or Enter or Space), and closes it on another click, a click
 * outside or Escape, or the page scrolling. No hover. The byline says which one is open, so clicking the other chip swaps
 * them.
 */
function ChipPopover({
  trigger,
  label,
  open,
  onOpenChange,
  children,
}: {
  trigger: React.ReactNode;
  label: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}) {
  const chip = useRef<HTMLButtonElement>(null);
  useCloseOnScroll(open, () => onOpenChange(false));

  return (
    <Popover open={open} onOpenChange={(next, { event }) => (next || !isDrag(event)) && onOpenChange(next)}>
      <PopoverTrigger ref={chip} className={styles.chip}>
        {trigger}
      </PopoverTrigger>
      {/* clear of the dotted box round the chip, which sticks out 6px below it */}
      <PopoverContent
        align="start"
        alignOffset={({ positioner }) => slideToFit(chip.current, positioner.width)}
        sideOffset={12}
        collisionAvoidance={STAY_PUT}
        className={styles.popover}
      >
        <CapsLabel>{label}</CapsLabel>
        {children}
      </PopoverContent>
    </Popover>
  );
}

/**
 * Who wrote it and how much AI was involved, then this page's own note on how it was made. What that means for this
 * kind of page (the same for every page of the kind) waits behind the info button, for whoever wants it.
 */
function AuthorDetails({ item }: { item: BylineItem }) {
  const copy = kindCopy[kindOf(item)];
  const [more, setMore] = useState(false);
  return (
    <div className={styles.section}>
      <div className={styles.head}>
        <span className={styles.name}>{authorsOf(item)}</span>
        {/* How it was made, as a badge that's also the info button: it opens what that means for this kind of page.
            With no authorship stated, the info button alone */}
        {item.authorship ? (
          <Badge
            variant="outline"
            className={styles.authorship}
            render={<button type="button" aria-expanded={more} onClick={() => setMore(!more)} />}
          >
            {authorshipLabel[item.authorship]}
            <InfoIcon aria-hidden="true" data-icon="inline-end" />
          </Badge>
        ) : (
          <button
            type="button"
            className={styles.infoButton}
            aria-label={`About ${kindOf(item)}s and AI`}
            aria-expanded={more}
            onClick={() => setMore(!more)}
          >
            <InfoIcon aria-hidden="true" />
          </button>
        )}
      </div>
      {item.authorshipNote && <p className={styles.note}>{item.authorshipNote}</p>}
      {more && (
        <div className={styles.kindInfo}>
          <p className={styles.text}>{copy}</p>
        </div>
      )}
    </div>
  );
}

/** When it was published, really updated and last changed, and where it lives. */
function DateDetails({ item }: { item: BylineItem }) {
  const updated = updatedOf(item);
  const rows = [
    item.publishedAt && { label: "Published", value: formatDate(item.publishedAt) },
    updated && { label: "Updated", value: formatDate(updated) },
    { label: "Last changed", value: formatDate(item.updatedAt) },
  ].filter((row) => !!row);
  return (
    <div className={styles.section}>
      <dl className={styles.rows}>
        {rows.map((row) => (
          <div key={row.label} className={styles.row}>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
      <p className={styles.text}>
        {item.source === "approute" && item.file ? (
          <>
            This page is code: <code className={styles.code}>{item.file.replace(/^src\//, "")}</code>. Updated marks a
            real revision; Last changed counts any edit, however small.
          </>
        ) : (
          "Updated marks a real revision; Last changed counts any edit, however small."
        )}
      </p>
    </div>
  );
}

// How far `el` sits below the top of `box`'s padding edge, from layout offsets, so transforms (an opening animation) don't skew it
function offsetWithin(el: HTMLElement, box: HTMLElement) {
  const pageTop = (node: HTMLElement) => {
    let top = 0;
    for (let n: HTMLElement | null = node; n; n = n.offsetParent as HTMLElement | null) top += n.offsetTop;
    return top;
  };
  // A positioned box is its children's offsetParent, so offsets are already measured from its padding edge
  let top = 0;
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) {
    if (n === box) return top;
    top += n.offsetTop;
  }
  return pageTop(el) - pageTop(box) - box.clientTop;
}

/**
 * "I want to see more": a full panel, not a popover, since a tag can have a dozen notes. The page's tags filter a feed of
 * every other note that shares one, most shared tags first. A drawer on a phone, a modal elsewhere (the site's NavPanel).
 */
export function RelatedPanel({
  item,
  related,
  triggerClassName,
}: {
  item: BylineItem;
  related: RelatedNote[];
  /** The button's class, in place of the byline's chip. */
  triggerClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [tag, setTag] = useState<string | null>(null);
  const shown = tag ? related.filter((r) => r.shared.includes(tag)) : related;

  // The modal sizes to its contents, so each filter would give it a new height. The feed keeps the tallest
  // height they've shown instead: they open on All, the longest, so the panel settles there and switching filters never
  // moves it. But never taller than the panel can show, or a short list would scroll through empty space.
  // Measured whenever the area appears or changes size, not on open: the panel's contents mount a moment after it opens,
  // so measuring then found nothing, missed All, and let the first small filter shrink the panel
  const [area, setArea] = useState<HTMLDivElement | null>(null);
  const tallest = useRef(0);
  const [held, setHeld] = useState(0);
  useLayoutEffect(() => {
    if (!area) return;
    const measure = () => {
      tallest.current = Math.max(tallest.current, area.offsetHeight);
      const box = scrollBox(area);
      let room = Infinity;
      if (box) {
        // Layout offsets, not getBoundingClientRect: the panel zooms in as it opens, and a scaled rect would overstate the
        // room and push the feed past the panel's bottom padding
        const top = offsetWithin(area, box);
        room = Math.floor(box.clientHeight - top - (parseFloat(getComputedStyle(box).paddingBottom) || 0));
      }
      const next = Math.min(tallest.current, room);
      setHeld((prev) => (prev === next ? prev : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(area);
    return () => observer.disconnect();
  }, [area, tag]);
  // Each open starts fresh from All; on open, not close, so the list doesn't change under the closing animation
  const openChange = (next: boolean) => {
    if (next) {
      setTag(null);
      setHeld(0);
      tallest.current = 0;
    }
    setOpen(next);
  };
  const filters = [
    { tag: null, label: "All", count: related.length },
    ...(item.tags ?? []).map((t) => ({ tag: t, label: t, count: related.filter((r) => r.shared.includes(t)).length })),
  ].filter((f) => f.count > 0);

  return (
    <NavPanel
      open={open}
      onOpenChange={openChange}
      triggerClassName={triggerClassName ?? styles.chip}
      trigger={
        <>
          {/* in dots in the byline; a button with a look of its own (the feed's bars) keeps the line icon */}
          {triggerClassName ? <TagsIcon aria-hidden="true" className={styles.icon} /> : <DotIcon name="tag" />}
          Related · {related.length}
        </>
      }
      eyebrow="Related"
      title={item.title}
      subtitle={`${related.length} ${related.length === 1 ? "note shares" : "notes share"} a tag with this page`}
      closeLabel="Close related notes"
    >
      <div role="group" aria-label="Filter by tag" className={styles.filters}>
        {filters.map((f) => (
          <button
            key={f.label}
            type="button"
            aria-pressed={tag === f.tag}
            onClick={() => setTag(f.tag)}
            className={cn(styles.filter, tag === f.tag && styles.filterOn)}
          >
            {f.label}
            <span className={styles.filterCount}>{f.count}</span>
          </button>
        ))}
      </div>
      {/* the feed holds its tallest height, so switching filters never resizes the panel */}
      <div
        ref={setArea}
        className={cn(styles.feedArea, held > 0 && styles.feedHeld)}
        style={held > 0 ? ({ "--feed-height": `${held}px` } as React.CSSProperties) : undefined}
      >
        <ul className={styles.feed}>
          {shown.map((r) => (
            <li key={r.path} className={styles.entry}>
              <NextLink href={r.path} className={styles.entryTitle} onClick={() => setOpen(false)}>
                {r.title}
              </NextLink>
              {r.description && <p className={styles.text}>{r.description}</p>}
              <p className={styles.entryMeta}>
                {r.publishedAt && <span>{formatDate(r.publishedAt)}</span>}
                {r.shared.length > 0 && (
                  <span className={styles.entryTags}>
                    {r.shared.map((t) => (
                      <NextLink
                        key={t}
                        href={noteTagHref(t)}
                        // the tag the panel is filtered to shows as selected, as on /gems's cards
                        data-on={t === tag || undefined}
                        className={styles.tagLink}
                        onClick={() => setOpen(false)}
                      >
                        {t}
                      </NextLink>
                    ))}
                  </span>
                )}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </NavPanel>
  );
}

/**
 * An article's byline, as chips under its title: the author and the date open quick popovers with the details
 * (AI authorship, what it means here, revisions), and Related opens a full panel with every note sharing a tag.
 * Each chip is left out when the page has nothing for it.
 */
export function BylineChips({ item, related }: { item: BylineItem; related: RelatedNote[] }) {
  // One popover at a time: opening a chip's takes over, and a chip closing only clears it if it's still the open one
  const [openChip, setOpenChip] = useState<"author" | "date" | null>(null);
  const chip = (name: "author" | "date") => ({
    open: openChip === name,
    onOpenChange: (next: boolean) => setOpenChip((current) => (next ? name : current === name ? null : current)),
  });

  // The parts the page has, with a short rule between each two
  const parts = [
    <ChipPopover
      key="author"
      {...chip("author")}
      label="Authorship"
      trigger={
        <>
          <DotIcon name="person" />
          {authorsOf(item)}
        </>
      }
    >
      <AuthorDetails item={item} />
    </ChipPopover>,
    item.publishedAt && (
      <ChipPopover
        key="date"
        {...chip("date")}
        label="Dates"
        trigger={
          <>
            <DotIcon name="calendar" />
            {formatDate(item.publishedAt)}
          </>
        }
      >
        <DateDetails item={item} />
      </ChipPopover>
    ),
    related.length > 0 && <RelatedPanel key="related" item={item} related={related} />,
  ].filter((part): part is React.JSX.Element => !!part);

  return (
    <div className={styles.chips}>
      {/* each part carries the rule before it (module), so a part that wraps to a new line doesn't leave one behind */}
      {parts.map((part) => (
        <span key={part.key} className={styles.part}>
          {part}
        </span>
      ))}
    </div>
  );
}
