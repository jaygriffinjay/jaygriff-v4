// goatboat: 29b795d7-1a80-4aa7-a4a1-4d89e3ccbf10
import NextLink from "next/link";
import { ChevronLeftIcon, ChevronRightIcon, GitCompareIcon, LayersIcon, LayoutGridIcon } from "lucide-react";
import { H2, H3, Muted, Paragraph } from "@/components/typography";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { cn } from "@/lib/utils";
import styles from "./page.module.css";

type Part = { n: number; title: string; date: string; note: string };
type Series = { title: string; kind: "versions" | "sequence"; parts: Part[] };

// Made up: a plan rewritten as work goes on, where the newest part is the current one
const PLAN: Series = {
  title: "Projects, media and schema",
  kind: "versions",
  parts: [
    { n: 1, title: "The plan", date: "Dec 4", note: "Both phases planned: subprojects and stage, then media" },
    { n: 2, title: "Phase 2: assets as a library", date: "Dec 5", note: "Phase 1 done; media rewritten as a searchable library" },
    { n: 3, title: "Phase 2: what we built", date: "Dec 11", note: "The library shipped; uses replace the old table" },
    { n: 4, title: "Phase 2 retrospective", date: "Dec 18", note: "What held up, what changed, what's next" },
  ],
};

// Made up: separate articles meant to be read in order
const BUILD_LOG: Series = {
  title: "Building goatboat",
  kind: "sequence",
  parts: [
    { n: 1, title: "Why a CMS of my own", date: "Oct 12", note: "The problem with content spread across repos" },
    { n: 2, title: "Routes as data", date: "Oct 25", note: "Code pages get rows without moving" },
    { n: 3, title: "Agents propose, I approve", date: "Nov 5", note: "Every change through a proposal" },
    { n: 4, title: "Projects and subprojects", date: "Dec 4", note: "One level of nesting, and stages" },
    { n: 5, title: "Assets as a library", date: "Dec 11", note: "Files an agent can find by what they show" },
  ],
};

// The part a reader is on in the navigation samples
const CURRENT = 2;

/** A page in miniature: a title and grey lines for text, like a page thumbnail in a PDF organiser. */
function Sheet({ title, index, className }: { title?: string; index?: number; className?: string }) {
  return (
    <span className={cn(styles.sheet, className)} data-i={index} aria-hidden="true">
      {title && <span className={styles.sheetTitle}>{title}</span>}
      <span className={styles.sheetLine} />
      <span className={styles.sheetLine} />
      <span className={cn(styles.sheetLine, styles.sheetLineShort)} />
      <span className={styles.sheetLine} />
      <span className={cn(styles.sheetLine, styles.sheetLineShort)} />
    </span>
  );
}

/** Which part a series leads with: the newest of a plan's versions, the first of a sequence. */
const leading = (series: Series) => (series.kind === "versions" ? series.parts.at(-1)! : series.parts[0]);

/** A series as a card in a list: its leading part on top of a stack whose edges show there's more behind it. */
function StackCard({ series }: { series: Series }) {
  const lead = leading(series);
  return (
    <NextLink href="#series-home" className={styles.stackCard}>
      <span className={styles.stack}>
        <Sheet title={lead.title} className={styles.stackTop} />
      </span>
      <span className={styles.cardText}>
        <span className={styles.cardKicker}>
          <LayersIcon className={styles.icon} />
          Series · {series.parts.length} parts
        </span>
        <span className={styles.cardTitle}>{series.title}</span>
        <span className={styles.cardMeta}>
          {series.kind === "versions" ? `Latest: ${lead.title}, ${lead.date}` : `Starts with ${lead.title}`}
        </span>
      </span>
    </NextLink>
  );
}

/** The same card with its parts fanned out instead of stacked. */
function FanCard({ series }: { series: Series }) {
  const shown = series.parts.slice(-3);
  return (
    <NextLink href="#series-home" className={styles.stackCard}>
      <span className={styles.fan}>
        {shown.map((part, i) => (
          <Sheet key={part.n} title={part.title} index={i} className={styles.fanSheet} />
        ))}
      </span>
      <span className={styles.cardText}>
        <span className={styles.cardKicker}>
          <LayersIcon className={styles.icon} />
          Series · {series.parts.length} parts
        </span>
        <span className={styles.cardTitle}>{series.title}</span>
      </span>
    </NextLink>
  );
}

/** A series as a feed row: no picture, a numbered segment per part, the leading one filled. */
function RowCard({ series }: { series: Series }) {
  const lead = leading(series);
  return (
    <NextLink href="#series-home" className={styles.rowCard}>
      <span className={styles.cardKicker}>
        <LayersIcon className={styles.icon} />
        Series
      </span>
      <span className={styles.cardTitle}>{series.title}</span>
      <span className={styles.segments}>
        {series.parts.map((part) => (
          <span key={part.n} className={styles.segment} data-on={part.n === lead.n || undefined}>
            {part.n}
          </span>
        ))}
      </span>
      <span className={styles.cardMeta}>{lead.note}</span>
    </NextLink>
  );
}

/** The series home as a grid of page thumbnails, numbered, each with its date and note. */
function OrganizerGrid({ series }: { series: Series }) {
  const lead = leading(series);
  return (
    <ol className={styles.grid}>
      {series.parts.map((part) => {
        const superseded = series.kind === "versions" && part.n !== lead.n;
        return (
          <li key={part.n}>
            <NextLink href="#in-a-part" className={styles.gridItem} data-current={part.n === lead.n || undefined} data-superseded={superseded || undefined}>
              <span className={styles.gridSheetWrap}>
                <Sheet title={part.title} className={styles.gridSheet} />
                <span className={styles.badge}>{part.n}</span>
              </span>
              <span className={styles.gridTitle}>{part.title}</span>
              <span className={styles.gridDate}>
                {part.date}
                {part.n === lead.n && series.kind === "versions" && " · current"}
              </span>
              <span className={styles.gridNote}>{part.note}</span>
            </NextLink>
          </li>
        );
      })}
    </ol>
  );
}

/** The series home as a timeline: a line down the left, a dot per part, what each one changed. */
function Timeline({ series }: { series: Series }) {
  return (
    <ol className={styles.timeline}>
      {series.parts.map((part) => (
        <li key={part.n} className={styles.timelineItem}>
          <span className={styles.timelineDot} />
          <span className={styles.timelineDate}>
            Part {part.n} · {part.date}
          </span>
          <NextLink href="#in-a-part" className={styles.timelineTitle}>
            {part.title}
          </NextLink>
          <span className={styles.gridNote}>{part.note}</span>
        </li>
      ))}
    </ol>
  );
}

/** One line under a part's byline: which series and part, previous and next, all parts, and compare. */
function NavBar({ series, compare }: { series: Series; compare?: boolean }) {
  const prev = series.parts.find((p) => p.n === CURRENT - 1);
  const next = series.parts.find((p) => p.n === CURRENT + 1);
  return (
    <nav className={styles.navBar} aria-label="Series">
      <NextLink href="#series-home" className={styles.navSeries}>
        <LayersIcon className={styles.icon} />
        {series.title}
      </NextLink>
      <span className={styles.navCount}>
        Part {CURRENT} of {series.parts.length}
      </span>
      <span className={styles.navSteps}>
        {prev && (
          <NextLink href="#in-a-part" className={styles.navLink} title={prev.title}>
            <ChevronLeftIcon className={styles.icon} />
            Part {prev.n}
          </NextLink>
        )}
        {next && (
          <NextLink href="#in-a-part" className={styles.navLink} title={next.title}>
            Part {next.n}
            <ChevronRightIcon className={styles.icon} />
          </NextLink>
        )}
        <NextLink href="#series-home" className={styles.navLink}>
          <LayoutGridIcon className={styles.icon} />
          All parts
        </NextLink>
        {compare && prev && (
          <NextLink href="#comparing-parts" className={styles.navLink}>
            <GitCompareIcon className={styles.icon} />
            Compare with part {prev.n}
          </NextLink>
        )}
      </span>
    </nav>
  );
}

/** A numbered segment per part, the one being read filled, each a link; the series name before it. */
function SegmentStrip({ series }: { series: Series }) {
  return (
    <nav className={styles.strip} aria-label="Series">
      <NextLink href="#series-home" className={styles.navSeries}>
        <LayersIcon className={styles.icon} />
        {series.title}
      </NextLink>
      <ol className={styles.stripParts}>
        {series.parts.map((part) => (
          <li key={part.n} className={styles.stripPart}>
            <NextLink
              href="#in-a-part"
              className={styles.stripLink}
              data-on={part.n === CURRENT || undefined}
              aria-current={part.n === CURRENT ? "page" : undefined}
              title={part.title}
            >
              <span className={styles.stripBar} />
              <span className={styles.stripLabel}>{part.n}</span>
            </NextLink>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** On an older version: a notice that there's a newer one, and a link straight to it. */
function SupersededNotice({ series }: { series: Series }) {
  const lead = leading(series);
  return (
    <div className={styles.notice}>
      <LayersIcon className={styles.noticeIcon} />
      <span>
        This is part 1 of {series.parts.length} in <NextLink href="#series-home" className={styles.inlineLink}>{series.title}</NextLink>, and has been
        updated since. <NextLink href="#in-a-part" className={styles.inlineLink}>Read the latest, part {lead.n}: {lead.title} ({lead.date})</NextLink>
      </span>
    </div>
  );
}

/** Lines of two parts' bodies, unchanged, removed and added, as a unified diff. */
const DIFF: { kind: "same" | "removed" | "added"; text: string }[] = [
  { kind: "same", text: "## The design: files, and where they're used" },
  { kind: "removed", text: "A `media` table holds one row per file in R2, and `media_uses` records where each is used." },
  { kind: "added", text: "An `assets` table holds one row per file in R2, and `asset_uses` records where each is used." },
  { kind: "same", text: "" },
  { kind: "removed", text: "On save, goatboat records an `inline` use for each image in a body." },
  { kind: "added", text: "Images inside an article body are not uses. The renderer looks their urls up in the library." },
  { kind: "added", text: "" },
  { kind: "added", text: "## Finding files: `find_media`" },
];

function UnifiedDiff() {
  return (
    <div className={styles.diff}>
      <div className={styles.diffHead}>
        <span>
          Part 1 → Part 2 <span className={styles.diffMeta}>2 lines changed, 2 added</span>
        </span>
      </div>
      <pre className={styles.diffBody}>
        {DIFF.map((line, i) => (
          <span key={i} className={styles.diffLine} data-kind={line.kind}>
            <span className={styles.diffSign}>{line.kind === "removed" ? "−" : line.kind === "added" ? "+" : " "}</span>
            {line.text || " "}
          </span>
        ))}
      </pre>
    </div>
  );
}

/** Two parts side by side, a changed paragraph marked on each side. */
function SideBySide() {
  return (
    <div className={styles.sideBySide}>
      {[
        { label: "Part 1 · Dec 4", body: "A `media` table holds one row per file in R2, and `media_uses` records where each is used. On save, goatboat records an inline use for each image in a body.", kind: "removed" },
        { label: "Part 2 · Dec 5", body: "An `assets` table holds one row per file in R2, and `asset_uses` records where each is used. Images inside an article body are not uses.", kind: "added" },
      ].map((side) => (
        <div key={side.label} className={styles.side}>
          <span className={styles.sideLabel}>{side.label}</span>
          <p className={styles.sideBody} data-kind={side.kind}>
            {side.body}
          </p>
        </div>
      ))}
    </div>
  );
}

/** Ways to show a series: a card for it in lists, its home page, navigation inside a part, and comparing two parts. */
export default function SeriesDesignsPage() {
  return (
    <PageLayout hideRelated>
      <PageHeader intro="A series is pages that belong together: one document rewritten over time, or articles read in order. Each part keeps its own page; these are ways to tie them together. The series here are made up." />

      <H2>A series in a list</H2>
      <Paragraph>
        Where a series shows up among other pages: the homepage feed, a project's notes, related cards. It needs to read as more than one page at a glance, and open
        the series home when clicked. A versions series leads with its newest part; a sequence with its first.
      </Paragraph>

      <H3>A. Paper stack</H3>
      <div className={styles.cards}>
        <StackCard series={PLAN} />
        <StackCard series={BUILD_LOG} />
      </div>

      <H3>B. Fanned</H3>
      <div className={styles.cards}>
        <FanCard series={PLAN} />
        <FanCard series={BUILD_LOG} />
      </div>

      <H3>C. Row with a segment per part</H3>
      <Paragraph>For text-only lists, where cards have no picture.</Paragraph>
      <div className={styles.rows}>
        <RowCard series={PLAN} />
        <RowCard series={BUILD_LOG} />
      </div>

      <H2 id="series-home">The series home</H2>
      <Paragraph>
        The series' own page, where the stack opens: its description, then every part. In a versions series the current part is outlined and the older ones dimmed;
        in a sequence they're all equal.
      </Paragraph>

      <H3>A. Organizer grid</H3>
      <Muted>Versions</Muted>
      <OrganizerGrid series={PLAN} />
      <Muted>Sequence</Muted>
      <OrganizerGrid series={BUILD_LOG} />

      <H3>B. Timeline</H3>
      <Timeline series={PLAN} />

      <H2 id="in-a-part">Inside a part</H2>
      <Paragraph>
        What a reader sees on a part's own page, under its byline, so they always know it's one of several and can move along. Shown here on part {CURRENT}.
      </Paragraph>

      <H3>A. One line under the byline</H3>
      <Muted>Versions, with compare</Muted>
      <NavBar series={PLAN} compare />
      <Muted>Sequence</Muted>
      <NavBar series={BUILD_LOG} />

      <H3>B. Segment strip</H3>
      <SegmentStrip series={PLAN} />
      <SegmentStrip series={BUILD_LOG} />

      <H3>C. Notice on an older version</H3>
      <Paragraph>Only in a versions series, on any part that isn't the latest, so nobody follows an old plan by mistake.</Paragraph>
      <SupersededNotice series={PLAN} />

      <H2 id="comparing-parts">Comparing parts</H2>
      <Paragraph>
        For a versions series, "Compare with part 1" opens one of these. Markdown parts only: code pages have no body to compare. The diff could reuse the highlighting
        goatboat's proposal page already draws.
      </Paragraph>

      <H3>A. Unified diff</H3>
      <UnifiedDiff />

      <H3>B. Side by side</H3>
      <SideBySide />
    </PageLayout>
  );
}
