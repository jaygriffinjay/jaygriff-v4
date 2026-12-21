// goatboat: d636ecc5-6232-4cb9-a040-d2c039672a5a
import NextLink from "next/link";
import { ChevronRight, FlaskConical } from "lucide-react";
import { Callout } from "@/components/site/callout";
import { NoteCards } from "@/components/site/note-cards";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { H2, H3, Paragraph } from "@/components/typography";
import { getContentByPath } from "@/lib/goatboat";
import { cn } from "@/lib/utils";
import { CardPile } from "@/components/site/card-pile";
import styles from "./page.module.css";

/** One sample in a stack: where it lives, its title and its one-line description. */
type Sample = { path: string; title: string; description: string; standIn?: boolean };

// The one published sample, read live; and two made-up titles to fill out a day's stack, since it's the only one so far
const ZOD_PATH = "/notes/zod-types-vanish-at-runtime";
const STAND_INS: Sample[] = [
  {
    path: "#rust-lifetimes",
    title: "Rust lifetimes for people who'd rather not",
    description: "A gentle walk through borrowing, with one diagram per idea.",
    standIn: true,
  },
  {
    path: "#css-grid-week",
    title: "A week of CSS grid, one layout a day",
    description: "Seven small layouts, each with the grid lines drawn in.",
    standIn: true,
  },
];

// Two more made-up titles, for a busier day's deck
const MORE_STAND_INS: Sample[] = [
  {
    path: "#sql-joins",
    title: "SQL joins, drawn as overlapping guest lists",
    description: "Inner, left and full joins as two party invites and who gets in.",
    standIn: true,
  },
  {
    path: "#regex-tour",
    title: "Regular expressions you'll actually use",
    description: "Ten patterns, each with the text it matches highlighted.",
    standIn: true,
  },
];

// What every stack says about itself, in one line
const LABEL = "Samples";
const EXPLAINER = "stand-in posts I generated while building the site";

/** The day's heading, as the feed draws one. */
function Day() {
  return <H3 className={styles.day}>Sunday, December 20, 2026</H3>;
}

/** A sample's title as a link; a stand-in's goes nowhere and says so. */
function Title({ sample, className }: { sample: Sample; className?: string }) {
  return sample.standIn ? (
    <span className={cn(className, styles.standIn)} title="A made-up title, to fill out the stack">
      {sample.title}
    </span>
  ) : (
    <NextLink href={sample.path} className={className}>
      {sample.title}
    </NextLink>
  );
}

/** A: one quiet line, the label and the titles run together, small. */
function Line({ samples }: { samples: Sample[] }) {
  return (
    <div className={styles.line}>
      <FlaskConical aria-hidden className={styles.lineIcon} />
      <span className={styles.lineLabel}>{LABEL}</span>
      {samples.map((sample) => (
        <Title key={sample.title} sample={sample} className={styles.lineTitle} />
      ))}
    </div>
  );
}

/** B: a tray, a quiet dashed box with the label and what samples are, the titles listed under it. */
function Tray({ samples }: { samples: Sample[] }) {
  return (
    <section className={styles.tray}>
      <p className={styles.trayHead}>
        <span className={styles.trayLabel}>{LABEL}</span>
        <span className={styles.trayExplainer}>{EXPLAINER}</span>
      </p>
      <ul className={styles.trayList}>
        {samples.map((sample) => (
          <li key={sample.title}>
            <Title sample={sample} className={styles.trayTitle} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** C: a deck, the first sample as a small card with the rest stacked behind it; it opens to the list. */
function Deck({ samples }: { samples: Sample[] }) {
  const [first, ...rest] = samples;
  return (
    <details className={styles.deck} data-depth={Math.min(rest.length, 2)}>
      <summary className={styles.deckCard}>
        <span className={styles.deckLabel}>
          {LABEL} · {samples.length}
        </span>
        <span className={styles.deckTitle}>{first.title}</span>
        <span className={styles.deckMore}>
          and {rest.length} more <ChevronRight aria-hidden className={styles.deckChevron} />
        </span>
      </summary>
      <ul className={styles.deckList}>
        {samples.map((sample) => (
          <li key={sample.title}>
            <Title sample={sample} className={styles.deckListTitle} />
            <span className={styles.deckListDescription}>{sample.description}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}

/** D: a fold, one row saying how many samples the day made, opening to their titles and descriptions. */
function Fold({ samples }: { samples: Sample[] }) {
  return (
    <details className={styles.fold}>
      <summary className={styles.foldRow}>
        <ChevronRight aria-hidden className={styles.foldChevron} />
        <span>
          {samples.length} samples <span className={styles.foldExplainer}>· {EXPLAINER}</span>
        </span>
      </summary>
      <ul className={styles.foldList}>
        {samples.map((sample) => (
          <li key={sample.title}>
            <Title sample={sample} className={styles.foldTitle} />
            <span className={styles.foldDescription}>{sample.description}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}

export default async function SampleStacksPage() {
  const page = await getContentByPath(ZOD_PATH);
  const zod: Sample | null =
    page && !("redirectTo" in page)
      ? { path: page.item.path, title: page.item.title, description: page.item.description ?? "" }
      : null;
  const samples = zod ? [zod, ...STAND_INS] : STAND_INS;

  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        Samples are stand-in posts generated while working on the site. They stay on the home feed, as a sign of what
        I'm working on, but quieter than real posts: a day's samples go in one stack instead of a card each. Below are
        four stacks, each under a day heading as the feed draws one. The Zod post is the real sample; the other two
        titles are made up, to fill out a day, and lead nowhere.
      </Paragraph>

      <H2>Today: a card each</H2>
      <Paragraph>How the feed shows a sample now, as any note: a full card, as loud as a real one.</Paragraph>
      <div className={styles.frame}>
        <Day />
        <NoteCards
          pages={samples.map((sample) => ({
            path: sample.path,
            title: sample.title,
            description: sample.description,
            publishedAt: null,
            cover: null,
          }))}
          columns={4}
          ellipsis="bright"
        />
      </div>

      <H2>A: Line</H2>
      <Paragraph>One small line: the label and the titles run together. The least room, and the titles still show.</Paragraph>
      <div className={styles.frame}>
        <Day />
        <Line samples={samples} />
      </div>

      <H2>B: Tray</H2>
      <Paragraph>
        A quiet dashed box: the label and what samples are, then the titles listed small. It explains itself in place.
      </Paragraph>
      <div className={styles.frame}>
        <Day />
        <Tray samples={samples} />
      </div>

      <H2>C: Deck</H2>
      <Paragraph>
        The first sample as a small card, the others stacked behind it. Tap it to open the day's list.
      </Paragraph>
      <div className={styles.frame}>
        <Day />
        <Deck samples={samples} />
      </div>

      <H2>C2: Pile</H2>
      <Paragraph>
        The deck as a messy pile, like papers on a desk: each card turned and nudged its own way, loosening a little on
        hover. A click spreads them out into a tidy grid, each card gliding to its place; "Stack them" piles them up
        again.
      </Paragraph>
      <div className={styles.frame}>
        <Day />
        <CardPile cards={samples} label={LABEL} explainer={EXPLAINER} />
      </div>

      <Paragraph>The same on a busier day, with five.</Paragraph>
      <div className={styles.frame}>
        <Day />
        <CardPile cards={[...samples, ...MORE_STAND_INS]} label={LABEL} explainer={EXPLAINER} />
      </div>

      <H2>D: Fold</H2>
      <Paragraph>One row with a count, closed until opened: the titles and descriptions are a tap away.</Paragraph>
      <div className={styles.frame}>
        <Day />
        <Fold samples={samples} />
      </div>

      <H2>On the sample itself</H2>
      <Paragraph>
        Whichever stack, each sample's own page opens with the note below, for anyone who lands there from a link
        or a search.
      </Paragraph>
      <Callout kind="note" title="A sample post">
        <Paragraph>
          Stand-in writing Claude generated to test how the site lays out text and code. It isn't my writing,
          but what it's about is what I was working on.
        </Paragraph>
      </Callout>
    </PageLayout>
  );
}
