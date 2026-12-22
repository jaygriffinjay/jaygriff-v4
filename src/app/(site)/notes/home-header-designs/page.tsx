// goatboat: df5e0341-ea5b-4979-9f57-69255bb3bd54
import { H2, H3, Muted, Paragraph } from "@/components/typography";
import { Callout } from "@/components/site/callout";
import { DissolveRule } from "./dissolve-rule";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { ParticleTitle, SITE_DOTS } from "@/components/site/particle-title";
import { cn } from "@/lib/utils";
import { DottedGlyph, GLYPHS, type GlyphName } from "./glyphs";
import styles from "./page.module.css";

/** Where the mark goes in the heading */
type Place = "row-end" | "after-name" | "top-right" | "rule-end" | "labelled";

/** The marks, each at the end of the name's row, where the plus is now */
const marks: { id: GlyphName; name: string; note: string }[] = [
  { id: "plus", name: "Plus", note: "There's more here. The home page has a bigger one, below." },
  { id: "arrow", name: "Arrow", note: "Somewhere to go: reads as a link to another page more than a card over this one." },
  { id: "arrowUpRight", name: "Arrow up and right", note: "Opens something: the mark the contact rows and external links use." },
  { id: "chevronRight", name: "Chevron right", note: "Lighter than the arrow: more, that way." },
  { id: "chevronDown", name: "Chevron down", note: "Something folded under the heading, to open." },
  { id: "ellipsis", name: "Dots", note: "Three dots: more about me, and the most dot-like of them." },
];

/** The places, each with the plus */
const places: { id: Place; name: string; note: string }[] = [
  { id: "row-end", name: "End of the row (chosen)", note: "At the far right of the name's row, centred on it: the heading's own corner." },
  { id: "after-name", name: "After the name", note: "Straight after the last letter, sitting on the name's line, as part of it." },
  { id: "top-right", name: "Top right", note: "The far right, level with the tops of the capitals, out of the name's way." },
  { id: "rule-end", name: "End of the rule", note: "Where the rule's dots run out, under the name: the header's last word." },
  { id: "labelled", name: "With a label", note: "At the end of the row with a word to say what it opens." },
];

/** Slightly bigger chevrons than the 24px one, with the name's dot spacing, growing and shrinking with it */
const chevrons: { id: string; mark: GlyphName; place: Place; bright?: boolean; name: string; note: string }[] = [
  { id: "32", mark: "chevron32", place: "row-end", name: "32px", note: "A step up from the small one: a line of dots spaced as the name's." },
  { id: "32-bold", mark: "chevron32Bold", place: "row-end", name: "32px, two dots thick", note: "The same, a little heavier." },
  { id: "40", mark: "chevron40", place: "row-end", name: "40px", note: "Another step up." },
  { id: "40-bold", mark: "chevron40Bold", place: "row-end", name: "40px, two dots thick", note: "The same, a little heavier." },
  { id: "48", mark: "chevron48", place: "row-end", name: "48px", note: "Twice the small one: about half the capitals' height." },
  { id: "48-bold", mark: "chevron48Bold", place: "row-end", name: "48px, two dots thick", note: "The same, a little heavier." },
  { id: "40-after", mark: "chevron40Bold", place: "after-name", name: "40px, two dots thick, after the name", note: "Straight after the name instead of at the row's end." },
];

/** Bigger pluses, the same way */
const pluses: typeof chevrons = [
  { id: "32", mark: "plus32", place: "row-end", name: "32px", note: "A step up from the small one: arms of dots spaced as the name's." },
  { id: "32-bold", mark: "plus32Bold", place: "row-end", name: "32px, two dots thick", note: "The same, a little heavier." },
  { id: "40", mark: "plus40", place: "row-end", name: "40px (chosen)", note: "Another step up: what the home page has." },
  { id: "40-bold", mark: "plus40Bold", place: "row-end", name: "40px, two dots thick", note: "The same, a little heavier." },
  { id: "48", mark: "plus48", place: "row-end", name: "48px", note: "Twice the small one: about half the capitals' height." },
  { id: "48-bold", mark: "plus48Bold", place: "row-end", name: "48px, two dots thick", note: "The same, a little heavier." },
  { id: "40-after", mark: "plus40Bold", place: "after-name", name: "40px, two dots thick, after the name", note: "Straight after the name instead of at the row's end." },
];

/** How high a big mark after the name sits: on the letters' foot, halfway up the capitals, or level with their tops */
type Align = "foot" | "middle" | "top";

/** More pluses straight after the name: how heavy, how high and how bright */
const plusesAfter: { id: string; mark: GlyphName; align: Align; bright?: boolean; name: string; note: string }[] = [
  { id: "48-foot", mark: "plus48Bold", align: "foot", name: "Larger, on the line", note: "48px, two dots thick, standing on the letters' foot." },
  { id: "40-heavy-foot", mark: "plus40Heavy", align: "foot", name: "Heavier, on the line", note: "40px, three dots thick, closer to the letters' weight." },
  { id: "48-middle", mark: "plus48Bold", align: "middle", name: "Halfway up", note: "48px, two dots thick, centred on the capitals, as a typed plus would be." },
  { id: "48-heavy-middle", mark: "plus48Heavy", align: "middle", bright: true, name: "Halfway up, heavier, full blue", note: "48px, three dots thick, as bright as the name: one more character of it." },
  { id: "32-top", mark: "plus32Bold", align: "top", name: "Raised", note: "32px, two dots thick, level with the tops of the capitals, like a superscript." },
  { id: "40-heavy-top", mark: "plus40Heavy", align: "top", bright: true, name: "Raised, heavier, full blue", note: "40px, three dots thick, as bright as the name." },
];

/** The home page's heading with a mark: my name in dots and the dissolving rule, the mark where `place` puts it. A
 * big mark (one bigger than 24px) grows and shrinks with the name; `bright` draws it as bright as the name, and
 * `align` sets how high it sits after the name */
function Heading({ mark, place, bright, align }: { mark: GlyphName; place: Place; bright?: boolean; align?: Align }) {
  const box = GLYPHS[mark].box;
  const big = box > 24;
  const glyph = (
    <span
      className={cn(big ? styles.markBig : styles.mark, bright && styles.markBright)}
      style={big ? ({ "--box": box } as React.CSSProperties) : undefined}
    >
      <DottedGlyph name={mark} className={big ? styles.glyphBig : styles.glyph} />
    </span>
  );
  const name = (
    <div className={place === "after-name" ? styles.nameFit : styles.nameFill}>
      <ParticleTitle text="Jay Griffin" grid={SITE_DOTS} />
    </div>
  );
  return (
    <div className={styles.heading}>
      {place === "rule-end" ? (
        <>
          {name}
          <div className={styles.ruleRow}>
            <DissolveRule className={styles.ruleBeside} />
            {glyph}
          </div>
        </>
      ) : (
        <>
          <div className={styles.row} data-place={place} data-align={align}>
            {name}
            {place === "labelled" ? (
              <span className={styles.labelled}>
                About me
                {glyph}
              </span>
            ) : (
              glyph
            )}
          </div>
          <DissolveRule className={styles.rule} />
        </>
      )}
    </div>
  );
}

/** Home header designs: a test page. */
export default function HomeHeaderDesignsPage() {
  return (
    <PageLayout siteFrame hideToc hideRelated>
      <PageHeader
        title="Home header designs"
        meta={false}
        intro="The mark beside my name on the home page, that opens the card about me: which one, and where."
      />
      <Callout kind="note" title="TL;DR">
        <Paragraph>
          The home page's heading is my name in dots, with a mark that opens a card about me. These are the marks and
          places I tried. The winner was a thin 40px plus at the end of the row, but it was too faint on a
          phone, so it's now a small thick chevron.
        </Paragraph>
      </Callout>
      <Paragraph>
        The home page's heading as it is, my name in dots and the dissolving rule, with the mark that opens the card about
        me tried a few ways. The marks are only pictures here; on the home page it's the button.
      </Paragraph>

      <H2 className={styles.groupName}>Mark</H2>
      <Muted>Each at the end of the name's row, where the home page has its plus.</Muted>
      {marks.map((option) => (
        <section key={option.id} className={styles.option}>
          <H3 className={styles.optionName}>{option.name}</H3>
          <Muted>{option.note}</Muted>
          <Heading mark={option.id} place="row-end" />
        </section>
      ))}

      <H2 className={styles.groupName}>Bigger chevrons</H2>
      <Muted>
        Chevrons a little bigger than the small one, with the name's dot spacing, growing and shrinking with it (sizes
        at the name's full size). Dimmed, as the plus is now.
      </Muted>
      {chevrons.map((option) => (
        <section key={option.id} className={styles.option}>
          <H3 className={styles.optionName}>{option.name}</H3>
          <Muted>{option.note}</Muted>
          <Heading mark={option.mark} place={option.place} bright={option.bright} />
        </section>
      ))}

      <H2 className={styles.groupName}>Bigger pluses</H2>
      <Muted>
        Pluses a little bigger than the small one, the same way: the name's dot spacing, growing and shrinking with it,
        dimmed.
      </Muted>
      {pluses.map((option) => (
        <section key={option.id} className={styles.option}>
          <H3 className={styles.optionName}>{option.name}</H3>
          <Muted>{option.note}</Muted>
          <Heading mark={option.mark} place={option.place} bright={option.bright} />
        </section>
      ))}

      <H2 className={styles.groupName}>Pluses after the name</H2>
      <Muted>More of the bigger pluses straight after the name: heavier, higher and brighter.</Muted>
      {plusesAfter.map((option) => (
        <section key={option.id} className={styles.option}>
          <H3 className={styles.optionName}>{option.name}</H3>
          <Muted>{option.note}</Muted>
          <Heading mark={option.mark} place="after-name" bright={option.bright} align={option.align} />
        </section>
      ))}

      <H2 className={styles.groupName}>Place</H2>
      <Muted>Each with the plus.</Muted>
      {places.map((option) => (
        <section key={option.id} className={styles.option}>
          <H3 className={styles.optionName}>{option.name}</H3>
          <Muted>{option.note}</Muted>
          <Heading mark="plus" place={option.id} />
        </section>
      ))}
    </PageLayout>
  );
}
