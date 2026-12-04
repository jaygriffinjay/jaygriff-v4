"use client";

import NextLink from "next/link";
import { useState } from "react";
import { CalendarDaysIcon, InfoIcon, TagsIcon, UserRoundIcon } from "lucide-react";
import { NavPanel } from "@/components/site/nav-panel";
import { CapsLabel, H2, Muted } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatDate, sameDay } from "@/lib/dates";
import type { ContentItem } from "@/lib/goatboat";
import { cn } from "@/lib/utils";
import styles from "./page.module.css";

export type SampleTag = { tag: string; count: number; others: { title: string; path: string }[] };
export type SampleRelated = {
  title: string;
  path: string;
  description: string | null;
  publishedAt: string | null;
  /** The page's tags this note carries too. */
  shared: string[];
};
export type Sample = {
  item: ContentItem;
  kind: "note" | "post";
  madeUp: boolean;
  tags: SampleTag[];
  /** Every other note sharing a tag, most shared first. */
  related: SampleRelated[];
};

// Pages with no authors listed are mine
const DEFAULT_AUTHOR = "Jay Griffin";

const authorshipLabel: Record<NonNullable<ContentItem["authorship"]>, string> = {
  human: "Human-written",
  "ai-assisted": "AI-assisted",
  "ai-generated": "AI-generated",
};

// DRAFT COPY, to rewrite in Jay's own words: what every note or post says about how it was written
const kindCopy: Record<Sample["kind"], { text: string; link: { label: string; href: string } }> = {
  note: {
    text: "Notes are my working notes from building software, and a lot of AI goes into them: I direct it, check it and edit it, but much of the wording is the model's. If you want to read my own writing, that's what the posts are for.",
    link: { label: "Read the posts", href: "/posts" },
  },
  post: {
    text: "Posts are written by hand, by me. No AI drafts them. For the AI-heavy working notes behind my projects, see the notes.",
    link: { label: "Browse the notes", href: "/notes" },
  },
};

const authorsOf = (item: ContentItem) => (item.authors?.length ? item.authors : [DEFAULT_AUTHOR]).join(", ");
const updatedOf = (item: ContentItem) =>
  item.revisedAt && !(item.publishedAt && sameDay(item.revisedAt, item.publishedAt)) ? item.revisedAt : null;
const tagCount = (n: number) => `${n} ${n === 1 ? "tag" : "tags"}`;
const feedHref = (tag: string) => `/notes/feed?tag=${encodeURIComponent(tag)}`;

/* ─── panels ─────────────────────────────────────────────────── */

function AuthorPanel({ sample }: { sample: Sample }) {
  const { item, kind } = sample;
  const copy = kindCopy[kind];
  return (
    <div className={styles.panelSection}>
      <div className={styles.panelHead}>
        <span className={styles.panelTitle}>{authorsOf(item)}</span>
        {item.authorship && <Badge variant="outline">{authorshipLabel[item.authorship]}</Badge>}
      </div>
      <p className={styles.panelText}>{copy.text}</p>
      {item.authorshipNote && (
        <p className={styles.panelNote}>
          <span className={styles.panelNoteLabel}>On this page: </span>
          {item.authorshipNote}
        </p>
      )}
      <NextLink href={copy.link.href} className={styles.panelLink}>
        {copy.link.label} →
      </NextLink>
    </div>
  );
}

function DatePanel({ sample }: { sample: Sample }) {
  const { item } = sample;
  const updated = updatedOf(item);
  const rows = [
    item.publishedAt && { label: "Published", value: formatDate(item.publishedAt) },
    updated && { label: "Updated", value: formatDate(updated) },
    { label: "Last changed", value: formatDate(item.updatedAt) },
  ].filter((row) => !!row);
  return (
    <div className={styles.panelSection}>
      <dl className={styles.panelRows}>
        {rows.map((row) => (
          <div key={row.label} className={styles.panelRow}>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
      <p className={styles.panelText}>
        {item.source === "approute" && item.file ? (
          <>
            This page is code: <code className={styles.panelCode}>{item.file.replace(/^src\//, "")}</code>. Updated
            marks a real revision, not every small fix.
          </>
        ) : (
          "Written in goatboat. Updated marks a real revision; Last changed counts any edit, however small."
        )}
      </p>
    </div>
  );
}

function TagsPanel({ sample }: { sample: Sample }) {
  if (!sample.tags.length) return <p className={styles.panelText}>No tags on this page.</p>;
  return (
    <div className={styles.panelTags}>
      {sample.tags.map(({ tag, count, others }) => (
        <div key={tag} className={styles.panelTag}>
          <div className={styles.panelHead}>
            <NextLink href={feedHref(tag)} className={styles.panelLink}>
              #{tag}
            </NextLink>
            <span className={styles.panelCount}>
              {count} {count === 1 ? "note" : "notes"}
            </span>
          </div>
          {others.length > 0 && (
            <ul className={styles.panelOthers}>
              {others.map((other) => (
                <li key={other.path}>
                  <NextLink href={other.path} className={styles.panelOther}>
                    {other.title}
                  </NextLink>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}

/**
 * "I want to see more": a full panel, not a popover, since a tag can have a dozen notes. The page's tags filter a feed of
 * every other note that shares one, most shared tags first. A drawer on a phone, a modal elsewhere (the site's NavPanel).
 */
function RelatedPanel({ sample, triggerClassName }: { sample: Sample; triggerClassName: string }) {
  const [open, setOpen] = useState(false);
  const [tag, setTag] = useState<string | null>(null);
  const { related } = sample;
  const shown = tag ? related.filter((r) => r.shared.includes(tag)) : related;
  const filters = [
    { tag: null, label: "All", count: related.length },
    ...sample.tags.map((t) => ({ tag: t.tag, label: `#${t.tag}`, count: related.filter((r) => r.shared.includes(t.tag)).length })),
  ].filter((f) => f.count > 0);

  return (
    <NavPanel
      open={open}
      onOpenChange={setOpen}
      triggerClassName={triggerClassName}
      trigger={
        <>
          <TagsIcon aria-hidden="true" className={styles.icon} />
          Related · {related.length}
        </>
      }
      eyebrow="Related"
      title={sample.item.title}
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
      <ul className={styles.relatedList}>
        {shown.map((r) => (
          <li key={r.path} className={styles.related}>
            <NextLink href={r.path} className={styles.relatedTitle}>
              {r.title}
            </NextLink>
            {r.description && <p className={styles.relatedDescription}>{r.description}</p>}
            <p className={styles.relatedMeta}>
              {r.publishedAt && <span>{formatDate(r.publishedAt)}</span>}
              {r.shared.map((t) => (
                <span key={t}>#{t}</span>
              ))}
            </p>
          </li>
        ))}
      </ul>
      {tag && (
        <NextLink href={feedHref(tag)} className={styles.panelLink}>
          Every note tagged #{tag} →
        </NextLink>
      )}
    </NavPanel>
  );
}

/** A part of the byline that opens its panel: on hover after a short rest, or on click or tap. */
function Panel({ trigger, triggerClassName, label, children }: {
  trigger: React.ReactNode;
  triggerClassName: string;
  label?: string;
  children: React.ReactNode;
}) {
  return (
    <Popover>
      <PopoverTrigger openOnHover delay={150} className={triggerClassName}>
        {trigger}
      </PopoverTrigger>
      <PopoverContent align="start" className={styles.panel}>
        {label && <CapsLabel>{label}</CapsLabel>}
        {children}
      </PopoverContent>
    </Popover>
  );
}

/* ─── designs ────────────────────────────────────────────────── */

/** A: the byline is the short version; each part opens its own panel. */
function Byline({ sample }: { sample: Sample }) {
  const { item } = sample;
  return (
    <div className={styles.byline}>
      <Panel trigger={`By ${authorsOf(item)}`} triggerClassName={styles.part} label="Who wrote this">
        <AuthorPanel sample={sample} />
      </Panel>
      {item.publishedAt && (
        <>
          <span aria-hidden>·</span>
          <Panel trigger={formatDate(item.publishedAt)} triggerClassName={styles.part} label="Dates">
            <DatePanel sample={sample} />
          </Panel>
        </>
      )}
      {sample.tags.length > 0 && (
        <>
          <span aria-hidden>·</span>
          <Panel trigger={tagCount(sample.tags.length)} triggerClassName={styles.part} label="Tags">
            <TagsPanel sample={sample} />
          </Panel>
        </>
      )}
    </div>
  );
}

/** B: a plain byline, and one button opening everything at once. */
function OnePanel({ sample }: { sample: Sample }) {
  const { item } = sample;
  return (
    <div className={styles.byline}>
      <span>By {authorsOf(item)}</span>
      {item.publishedAt && (
        <>
          <span aria-hidden>·</span>
          <span>{formatDate(item.publishedAt)}</span>
        </>
      )}
      <Panel
        trigger={
          <>
            <InfoIcon aria-hidden="true" className={styles.icon} />
            About this page
          </>
        }
        triggerClassName={cn(styles.part, styles.withIcon)}
      >
        <div className={styles.panelStack}>
          <CapsLabel>Who wrote this</CapsLabel>
          <AuthorPanel sample={sample} />
          <CapsLabel>Dates</CapsLabel>
          <DatePanel sample={sample} />
          <CapsLabel>Tags</CapsLabel>
          <TagsPanel sample={sample} />
        </div>
      </Panel>
    </div>
  );
}

/**
 * C: quiet chips with an icon each, each opening its panel. D and E are the same parts in other shapes. F keeps author
 * and date as popovers and gives tags a full Related panel.
 */
function Chips({
  sample,
  shape = "pill",
  tags = "popover",
}: {
  sample: Sample;
  shape?: "pill" | "bar" | "square";
  tags?: "popover" | "panel";
}) {
  const { item } = sample;
  const chip = cn(styles.chip, shape === "bar" && styles.barPart, shape === "square" && styles.squareChip);
  return (
    <div className={cn(styles.chips, shape === "bar" && styles.bar)}>
      <Panel
        trigger={
          <>
            <UserRoundIcon aria-hidden="true" className={styles.icon} />
            {authorsOf(item)}
          </>
        }
        triggerClassName={chip}
        label="Who wrote this"
      >
        <AuthorPanel sample={sample} />
      </Panel>
      {item.publishedAt && (
        <Panel
          trigger={
            <>
              <CalendarDaysIcon aria-hidden="true" className={styles.icon} />
              {formatDate(item.publishedAt)}
            </>
          }
          triggerClassName={chip}
          label="Dates"
        >
          <DatePanel sample={sample} />
        </Panel>
      )}
      {tags === "panel"
        ? sample.related.length > 0 && <RelatedPanel sample={sample} triggerClassName={chip} />
        : sample.tags.length > 0 && (
            <Panel
              trigger={
                <>
                  <TagsIcon aria-hidden="true" className={styles.icon} />
                  {tagCount(sample.tags.length)}
                </>
              }
              triggerClassName={chip}
              label="Tags"
            >
              <TagsPanel sample={sample} />
            </Panel>
          )}
    </div>
  );
}

const designs = [
  { name: "A. Byline", note: "One line, like an article byline. Each part is its own way in: the author, the date, the tags.", Design: Byline },
  { name: "B. One panel", note: "A plain byline, with everything else behind a single About this page.", Design: OnePanel },
  { name: "C. Icon chips", note: "The same three parts as quiet chips, so they look clickable without reading as links.", Design: Chips },
  {
    name: "D. Segmented bar",
    note: "The chips joined into one bar, divided between parts, like a small toolbar.",
    Design: ({ sample }: { sample: Sample }) => <Chips sample={sample} shape="bar" />,
  },
  {
    name: "E. Squared chips",
    note: "Separate chips as in C, with squared-off corners instead of pills.",
    Design: ({ sample }: { sample: Sample }) => <Chips sample={sample} shape="square" />,
  },
  {
    name: "F. Chips with a Related panel",
    note: "Author and date stay quick popovers. Tags become Related: a full panel with the page's tags as filters over a feed of every note that shares one.",
    Design: ({ sample }: { sample: Sample }) => <Chips sample={sample} tags="panel" />,
  },
];

/** Every design, each shown for every sample page, framed like the top of a real page. */
export function Designs({ samples }: { samples: Sample[] }) {
  return (
    <>
      {designs.map(({ name, note, Design }) => (
        <section key={name} className={styles.design}>
          <H2>{name}</H2>
          <Muted>{note}</Muted>
          {samples.map((sample) => (
            <div key={sample.item.id} className={styles.frame}>
              <p className={styles.frameTitle}>
                {sample.item.title}
                {sample.madeUp && <span className={styles.madeUp}>made up</span>}
              </p>
              {sample.item.description && <p className={styles.frameLead}>{sample.item.description}</p>}
              <Design sample={sample} />
            </div>
          ))}
        </section>
      ))}
    </>
  );
}
