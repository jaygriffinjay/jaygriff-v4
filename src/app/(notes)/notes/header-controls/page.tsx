// goatboat: e2b1da35-697c-4408-8cae-3f5f1fd80e6c
import { Fragment } from "react";
import { CalendarDaysIcon, LayersIcon, ListIcon, TagsIcon, UserRoundIcon } from "lucide-react";
import { H2, InlineCode, Muted, Paragraph } from "@/components/typography";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { cn } from "@/lib/utils";
import styles from "./page.module.css";

// Made-up headers to try each look on: a short byline and a longer one
const samples = [
  {
    title: "A Phosphene picture for every note: plan",
    lead: "Every note gets its own Phosphene picture, made from its id and coloured by its project, as its thumbnail on cards and in its header.",
    author: "Jay Griffin",
    date: "Dec 7, 2026",
    related: 4,
  },
  {
    title: "Route groups",
    lead: "How the app's folders split into route groups, and what each layout gives the pages inside it.",
    author: "Jay Griffin, Claude",
    date: "Nov 18, 2026",
    related: 12,
  },
];

// The looks to compare. Each sets the style of the top row's controls, the byline's chips, and whether the rows are pulled left
const designs = [
  {
    name: "A. Current",
    note: "The top row's controls are muted text with the standard link's blue block on hover; the byline's chips have a hairline ring at rest and turn blue on hover.",
    bar: styles.currentBar,
    chip: styles.currentChip,
    alignBar: false,
    alignChips: false,
  },
  {
    name: "B. Bare",
    note: "Both rows are just the icon and text at rest. On hover, the text and a ring turn blue, the chips' current hover. The padding stays, so nothing moves, but the text sits a little in from the title's edge.",
    bar: styles.bare,
    chip: styles.bare,
    alignBar: false,
    alignChips: false,
  },
  {
    name: "C. Bare, lined up",
    note: "B, with both rows pulled left by the padding, so at rest the first icon lines up with the title. The ring on hover reaches out past the title's edge.",
    bar: styles.bare,
    chip: styles.bare,
    alignBar: true,
    alignChips: true,
  },
  {
    name: "D. Chips above, bare byline",
    note: "The top row's controls become chips, with the byline's current ring at rest and no link block. The byline's metadata is bare, as in C, pulled left so it lines up with the title, as the chips' ring already does.",
    bar: styles.currentChip,
    chip: styles.bare,
    alignBar: false,
    alignChips: true,
  },
];

// D, with a blue mark between the byline's parts. The shapes are drawn in the module, picked by data-shape
const delimiters = [
  { name: "E. Diamond", shape: "diamond", note: "a small blue square turned on its corner" },
  { name: "E2. Tall diamond", shape: "diamond-tall", note: "a blue diamond 6px wide and 10px tall" },
  { name: "E3. Skinny diamond", shape: "diamond-skinny", note: "a blue diamond 5px wide and 12px tall" },
  { name: "E4. Needle diamond", shape: "diamond-needle", note: "a blue diamond 4px wide and 14px tall, nearly a bar with points" },
  { name: "E5. Tiny diamond", shape: "tiny-diamond", note: "a tiny blue square, 4px, turned on its corner" },
  { name: "F. Dot", shape: "dot", note: "a blue dot, like the · in Related · 4 but a touch bigger" },
  { name: "F2. Tiny dot", shape: "tiny-dot", note: "a tiny blue dot, 4px" },
  { name: "G. Square", shape: "square", note: "a small blue square" },
  { name: "G2. Tiny square", shape: "tiny-square", note: "a tiny blue square, 4px" },
  { name: "H. Vertical bar", shape: "bar", note: "a short, thick blue bar with rounded ends" },
  { name: "I. Vertical rule", shape: "rule", note: "a blue hairline as tall as the controls, like a toolbar's separator" },
  { name: "I2. Short separator", shape: "rule-short", note: "the site's blue separator (1px, the separator colour), only as tall as the text" },
  { name: "I3. Short border rule", shape: "rule-border", note: "the same short 1px line in the border colour, the quiet grey of the chips' ring" },
  { name: "J. Em dash", shape: "dash", note: "a blue em dash, as text" },
] as const;

type Shape = (typeof delimiters)[number]["shape"];

type Design = {
  name: string;
  note: string;
  bar: string;
  chip: string;
  alignBar: boolean;
  alignChips: boolean;
  delimiter?: Shape;
};

const allDesigns: Design[] = [
  ...designs,
  ...delimiters.map((d) => ({
    name: d.name,
    note: `D's chips and bare byline, with ${d.note} between the byline's parts.`,
    bar: styles.currentChip,
    chip: styles.bare,
    alignBar: false,
    alignChips: true,
    delimiter: d.shape,
  })),
];
type Sample = (typeof samples)[number];

/** A sample header in one design: the top row, the title and lead, then the byline. `held` pins every control in its hover look. */
function Header({ design, sample, held }: { design: Design; sample: Sample; held?: boolean }) {
  const bar = cn(design.bar, held && styles.held);
  const chip = cn(design.chip, held && styles.held);
  return (
    <div className={styles.frame}>
      <div
        className={cn(
          styles.topRow,
          design.bar === styles.currentBar && styles.linkRow,
          design.alignBar && styles.aligned,
        )}
      >
        <button type="button" className={bar}>
          <LayersIcon aria-hidden="true" className={styles.icon} />
          Also in this project
        </button>
        <button type="button" className={bar}>
          <ListIcon aria-hidden="true" className={styles.icon} />
          On this page
        </button>
      </div>
      <p className={styles.frameTitle}>{sample.title}</p>
      <p className={styles.frameLead}>{sample.lead}</p>
      <div
        className={cn(styles.byline, design.alignChips && styles.aligned, design.delimiter && styles.delimited)}
      >
        {[
          <button key="author" type="button" className={chip}>
            <UserRoundIcon aria-hidden="true" className={styles.icon} />
            {sample.author}
          </button>,
          <button key="date" type="button" className={chip}>
            <CalendarDaysIcon aria-hidden="true" className={styles.icon} />
            {sample.date}
          </button>,
          <button key="related" type="button" className={chip}>
            <TagsIcon aria-hidden="true" className={styles.icon} />
            Related · {sample.related}
          </button>,
        ].map((part, i) => (
          <Fragment key={part.key}>
            {i > 0 && design.delimiter && (
              <span aria-hidden="true" data-shape={design.delimiter} className={styles.delimiter} />
            )}
            {part}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

type Space = "margin" | "padding" | "gap";

/** A stretch of space in the box model diagram, filled with its kind's colour; a full-width band, or `inline` between two items. */
function Band({ kind, className, inline }: { kind: Space; className: string; inline?: boolean }) {
  return <span aria-hidden="true" data-kind={kind} className={cn(inline ? styles.bandInline : styles.band, className)} />;
}

/** A row of the diagram: the thing itself on the left, what it is and where it comes from on the right. */
function SpecRow({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <>
      <div className={styles.specCell}>{children}</div>
      <span className={styles.specLabel}>{label}</span>
    </>
  );
}

/** A chip, drawn open: its padding blue, then the icon, the gap after it, and the label. `ring` gives it the control chips' hairline. */
function SpecChip({ icon: Icon, label, ring }: { icon: typeof LayersIcon; label: string; ring?: boolean }) {
  return (
    <span className={cn(styles.specChip, ring && styles.specChipRing)}>
      <Icon aria-hidden="true" className={styles.icon} />
      <Band kind="gap" inline className={styles.w6px} />
      {label}
    </span>
  );
}

/**
 * The header's spacing, as browser dev tools draw the box model: each margin, padding and gap as a coloured band, labelled.
 * `balanced` tries 22px above and below both rows of chips, in place of today's 20px above and 24px below.
 */
function BoxModel({ balanced }: { balanced?: boolean }) {
  const above = balanced ? { className: styles.h22, px: "22px" } : { className: styles.h20, px: "20px" };
  const below = balanced ? { className: styles.h22, px: "22px" } : { className: styles.h24, px: "24px" };
  return (
    <section className={styles.design}>
      {balanced ? <H2>Balanced: 22px either side</H2> : <H2>The header's spacing</H2>}
      {balanced ? (
        <Muted>
          The same header with the space round each row of chips evened out: 22px above and 22px below the top row,
          and 22px above and below the byline, so each sits centred between its neighbours. The total height is the
          same as today's.
        </Muted>
      ) : (
        <Muted>
          The real header's numbers, at full size, from the notes layout below the wide breakpoint (where the top row
          shows). Each stretch of space is filled in, the way dev tools draw the box model.
        </Muted>
      )}
      <div className={styles.legend}>
        <span className={styles.legendItem}>
          <Band kind="margin" inline className={styles.swatch} /> margin
        </span>
        <span className={styles.legendItem}>
          <Band kind="padding" inline className={styles.swatch} /> padding
        </span>
        <span className={styles.legendItem}>
          <Band kind="gap" inline className={styles.swatch} /> gap
        </span>
      </div>
      {/* twice: drawn as the box model, then plain, as it would really look */}
      {[false, true].map((plain) => (
        <Fragment key={String(plain)}>
          {plain && <Muted>As it looks, without the colours:</Muted>}
          <div className={cn(styles.spec, plain && styles.specPlain)}>
            <SpecRow label={`${above.px} padding: the top of the content area`}>
              <Band kind="padding" className={above.className} />
            </SpecRow>
            <SpecRow label="top row: chips 28px tall, 8px apart">
              <div className={styles.specItems}>
                <SpecChip icon={LayersIcon} label="Also in this project" ring />
                <Band kind="gap" inline className={styles.w8} />
                <SpecChip icon={ListIcon} label="On this page" ring />
              </div>
            </SpecRow>
            <SpecRow label={`${below.px} padding: under the top row`}>
              <Band kind="padding" className={below.className} />
            </SpecRow>
            <SpecRow label="title: 22–32px text, 1.2 line height">
              <p className={styles.specTitle}>{samples[0].title}</p>
            </SpecRow>
            <SpecRow label="8–12px margin: above the lead">
              <Band kind="margin" className={styles.hHeadingBelow} />
            </SpecRow>
            <SpecRow label="lead: 14–17px text, 24px lines">
              <p className={styles.specLead}>{samples[0].lead}</p>
            </SpecRow>
            <SpecRow label={`${above.px} margin: above the byline`}>
              <Band kind="margin" className={above.className} />
            </SpecRow>
            <SpecRow label="byline: parts 28px tall, a 2px gap each side of the rule">
              <div className={styles.specItems}>
                <SpecChip icon={UserRoundIcon} label={samples[0].author} />
                <Band kind="gap" inline className={styles.w2} />
                <span className={styles.specRule} />
                <Band kind="gap" inline className={styles.w2} />
                <SpecChip icon={CalendarDaysIcon} label={samples[0].date} />
                <Band kind="gap" inline className={styles.w2} />
                <span className={styles.specRule} />
                <Band kind="gap" inline className={styles.w2} />
                <SpecChip icon={TagsIcon} label={`Related · ${samples[0].related}`} />
              </div>
            </SpecRow>
            <SpecRow label={`${below.px} margin: above the separator`}>
              <Band kind="margin" className={below.className} />
            </SpecRow>
            <SpecRow label="separator: 1px">
              <span className={styles.specSeparator} />
            </SpecRow>
          </div>
        </Fragment>
      ))}
    </section>
  );
}

/** One look for both kinds of control in a page header, the top row's links and the byline's chips: a test page. */
export default function HeaderControlsPage() {
  return (
    <PageLayout hideRelated hideToc>
      <PageHeader
        meta={false}
        intro="The top row's controls and the byline's chips are two looks today. This tries one for both: just the icon and text at rest, a blue ring and text on hover."
      />
      <Paragraph>
        Each design shows two made-up headers with live controls to hover, then the first one again held in its hover
        look. The buttons don't open anything. The styles are in <InlineCode>page.module.css</InlineCode>; the real
        ones are in <InlineCode>notes-bar.module.css</InlineCode> and <InlineCode>byline-chips.module.css</InlineCode>.
      </Paragraph>
      <BoxModel />
      <BoxModel balanced />
      {allDesigns.map((design) => (
        <section key={design.name} className={styles.design}>
          <H2>{design.name}</H2>
          <Muted>{design.note}</Muted>
          {samples.map((sample) => (
            <Header key={sample.title} design={design} sample={sample} />
          ))}
          <Muted>Held in the hover look:</Muted>
          <Header design={design} sample={samples[0]} held />
        </section>
      ))}
    </PageLayout>
  );
}
