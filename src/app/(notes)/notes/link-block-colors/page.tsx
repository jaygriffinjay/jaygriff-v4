// goatboat: 1684b5f8-ff9a-4d71-bcb3-3f0f0af5486a
import { Fragment } from "react";
import NextLink from "next/link";
import {
  Blockquote,
  Bold,
  H2,
  H3,
  InlineCode,
  List,
  ListItem,
  Muted,
  Paragraph,
  Small,
} from "@/components/typography";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { cn } from "@/lib/utils";
import styles from "./page.module.css";

type Setting = { label: string; className: string };

/** Faint blocks, which read best with light text */
const subtle: Setting[] = [
  { label: "10%", className: styles.s10 },
  { label: "15%", className: styles.s15 },
  { label: "20%", className: styles.s20 },
  { label: "25%, the separator", className: styles.s25 },
  { label: "30%", className: styles.s30 },
  { label: "35%", className: styles.s35 },
];

/** Strong blocks, which still carry today's dark text */
const strong: Setting[] = [
  { label: "60%", className: styles.s60 },
  { label: "80%", className: styles.s80 },
  { label: "100%, today's", className: styles.s100 },
];

/** With today's ring outside the block, and without it */
const rings: Setting[] = [
  { label: "With the ring", className: "" },
  { label: "No ring", className: styles.noRing },
];

/** Strong blocks for the rounded corners */
const rounded: Setting[] = [
  { label: "80%", className: styles.s80 },
  { label: "90%", className: styles.s90 },
  { label: "100%", className: styles.s100 },
];

/** No ring, and the block's corners square (today's) or rounded */
const radii: Setting[] = [
  { label: "Square", className: styles.noRing },
  { label: "2px", className: cn(styles.noRing, styles.r2) },
  { label: "3px", className: cn(styles.noRing, styles.r3) },
  { label: "4px", className: cn(styles.noRing, styles.r4) },
  { label: "6px", className: cn(styles.noRing, styles.r6) },
];

/** A grid of sample links: a row per strength, a column per option (with or without the ring unless given), all in one text colour. */
function BlockGrid({ strengths, text, columns = rings }: { strengths: Setting[]; text: string; columns?: Setting[] }) {
  return (
    <div className={styles.grid} style={{ "--columns": columns.length } as React.CSSProperties}>
      <span />
      {columns.map((r) => (
        <span key={r.label} className={styles.label}>
          {r.label}
        </span>
      ))}
      {strengths.map((s) => (
        <Fragment key={s.label}>
          <span className={styles.label}>{s.label}</span>
          {columns.map((r) => (
            <p key={r.label} className={styles.cell}>
              Read the{" "}
              <NextLink href="/notes" className={cn(styles.link, s.className, r.className, text)}>
                typography notes
              </NextLink>{" "}
              first.
            </p>
          ))}
        </Fragment>
      ))}
    </div>
  );
}

/** The near-final block: padded, 4px corners, no ring, dark text, at strengths just under the full blue */
const finalists: Setting[] = [
  { label: "70%", className: styles.s70 },
  { label: "75%", className: styles.s75 },
  { label: "80%", className: styles.s80 },
  { label: "85%", className: styles.s85 },
  { label: "90%", className: styles.s90 },
  { label: "95%", className: styles.s95 },
  { label: "100%", className: styles.s100 },
];

/** One strength of the near-final block in the places links appear: prose, a wrap, a run of links, bold and code inside a link, a code-only link, a heading, a list, a quote and small print. */
function InContext({ strength }: { strength: Setting }) {
  const link = cn(styles.link, strength.className, styles.noRing, styles.padded, styles.textDark);
  return (
    <div className={styles.option}>
      <p className={styles.optionName}>{strength.label}</p>
      <H3>
        <NextLink href="/notes" className={link}>
          A heading that is a link
        </NextLink>
      </H3>
      <Paragraph>
        A sentence with{" "}
        <NextLink href="/notes" className={link}>
          one link
        </NextLink>{" "}
        in it, then a longer one that runs on:{" "}
        <NextLink href="/notes" className={link}>
          the notes on typography, spacing and the colours of headings, links and muted text
        </NextLink>
        , which settle the look before anything else is built.
      </Paragraph>
      <Paragraph>
        Links side by side:{" "}
        <NextLink href="/notes" className={link}>
          design
        </NextLink>
        ,{" "}
        <NextLink href="/notes" className={link}>
          css
        </NextLink>{" "}
        and{" "}
        <NextLink href="/notes" className={link}>
          typography
        </NextLink>
        . A link with{" "}
        <NextLink href="/notes" className={link}>
          <Bold>bold</Bold> and <InlineCode>code</InlineCode> inside
        </NextLink>
        , and one that is only code:{" "}
        <NextLink href="/notes" className={link} data-code-only>
          <InlineCode>link.css</InlineCode>
        </NextLink>
        .
      </Paragraph>
      <List>
        <ListItem>
          <NextLink href="/notes" className={link}>
            A list item that is a link
          </NextLink>
        </ListItem>
        <ListItem>
          A list item with{" "}
          <NextLink href="/notes" className={link}>
            a link
          </NextLink>{" "}
          at its end
        </ListItem>
      </List>
      <Blockquote>
        A quote that points to{" "}
        <NextLink href="/notes" className={link}>
          its source
        </NextLink>
        .
      </Blockquote>
      <Small>
        Small print, with{" "}
        <NextLink href="/notes" className={link}>
          a small link
        </NextLink>
        .
      </Small>
    </div>
  );
}

/** The link's hover block, as today, in fainter blues: a test page. */
export default function LinkBlockColorsPage() {
  return (
    <PageLayout hideRelated hideToc>
      <PageHeader meta={false} intro="The links' hover block as it is today, in fainter blues and with different text on it." />
      <Paragraph>
        The block keeps today's shape and padding; only its colour changes, and whether the thin ring a little way
        outside it stays. Hover each link, and tab to them for the focus look, which is the same.
      </Paragraph>
      <section className={styles.group}>
        <H2>Near final: padded, 4px, no ring</H2>
        <Muted>
          The padded block with 4px corners, no ring and dark text, from 70% to 100%, in the places links
          appear: a heading, prose, a wrap, a run of links, bold and code inside a link, a code-only link, a list, a
          quote and small print.
        </Muted>
        {finalists.map((s) => (
          <InContext key={s.label} strength={s} />
        ))}
      </section>
      <section className={styles.group}>
        <H2>Faint blocks, light text</H2>
        <Muted>The block from 10% to 35% of the blue, with the headings' near-white text, with and without the ring.</Muted>
        <BlockGrid strengths={subtle} text={styles.textLight} />
      </section>
      <section className={styles.group}>
        <H2>Strong blocks, dark text</H2>
        <Muted>60% and 80% with today's dark text, with and without the ring; today's full blue last, to compare.</Muted>
        <BlockGrid strengths={strong} text={styles.textDark} />
      </section>
      <section className={styles.group}>
        <H2>No ring, rounded corners</H2>
        <Muted>
          The block alone, no ring, with dark text at 80%, 90% and 100%, its corners square as today or rounded. A link
          that wraps rounds each line's block on its own.
        </Muted>
        <BlockGrid strengths={rounded} text={styles.textDark} columns={radii} />
        {radii.slice(1).map((r) => (
          <div key={r.label} className={styles.option}>
            <p className={styles.optionName}>{r.label} at 100%, in a paragraph</p>
            <Paragraph>
              Most of the site's pages start from{" "}
              <NextLink href="/notes" className={cn(styles.link, styles.s100, r.className, styles.textDark)}>
                the notes on typography, spacing and the colours of headings, links and muted text
              </NextLink>
              , which settle the look before anything else is built.
            </Paragraph>
          </div>
        ))}
      </section>
      <section className={styles.group}>
        <H2>4px, drawn as padding</H2>
        <Muted>
          The 4px block, no ring, built from real padding instead of a spread shadow, so its corners are one curve with
          no seam. Left: the spread version from above. Right: the padded one, meant to look the same.
        </Muted>
        <BlockGrid
          strengths={rounded}
          text={styles.textDark}
          columns={[
            { label: "Spread, 4px", className: cn(styles.noRing, styles.r4) },
            { label: "Padding, 4px", className: cn(styles.noRing, styles.padded) },
          ]}
        />
        {[
          { label: "Spread, 4px at 100%", className: cn(styles.noRing, styles.r4) },
          { label: "Padding, 4px at 100%", className: cn(styles.noRing, styles.padded) },
        ].map((v) => (
          <div key={v.label} className={styles.option}>
            <p className={styles.optionName}>{v.label}, in a paragraph</p>
            <Paragraph>
              Most of the site's pages start from{" "}
              <NextLink href="/notes" className={cn(styles.link, styles.s100, v.className, styles.textDark)}>
                the notes on typography, spacing and the colours of headings, links and muted text
              </NextLink>
              , which settle the look before anything else is built.
            </Paragraph>
          </div>
        ))}
      </section>
      <section className={styles.group}>
        <H2>In a paragraph</H2>
        <Muted>The faint blocks with light text and no ring, on a link that wraps onto a second line.</Muted>
        {subtle.map((s) => (
          <div key={s.label} className={styles.option}>
            <p className={styles.optionName}>{s.label}</p>
            <Paragraph>
              Most of the site's pages start from{" "}
              <NextLink href="/notes" className={cn(styles.link, s.className, styles.noRing, styles.textLight)}>
                the notes on typography, spacing and the colours of headings, links and muted text
              </NextLink>
              , which settle the look before anything else is built.
            </Paragraph>
          </div>
        ))}
      </section>
    </PageLayout>
  );
}
