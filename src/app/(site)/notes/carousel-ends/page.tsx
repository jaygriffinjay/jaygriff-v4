// goatboat: 486c8d90-9032-42ad-a831-67d424ee0c22
import { FullBleed } from "@/components/layout/FullBleed";
import { Callout } from "@/components/site/callout";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { RelatedCards } from "@/components/site/related-cards";
import { H2, H3, Muted, Paragraph } from "@/components/typography";
import { getContentByPath } from "@/lib/goatboat";
import { AllCard, type AllDesign } from "./all-card";
import { ArrowRow, type ArrowDesign } from "./arrows";
import styles from "./page.module.css";

// A real page with ten related ones
const SOURCE = "/notes/llm-component-designer";

const ARROWS: { design: ArrowDesign; name: string; about: string }[] = [
  {
    design: "real",
    name: "On the site: dissolving past the row",
    about:
      "The dissolving edge, but on a half card past the four whole ones, so none of those are covered, with a big chevron at the end of it. View all is a narrower card at the end, dissolved the same way.",
  },
  { design: "before", name: "Before", about: "A gray square with a small chevron, level with the pictures." },
  {
    design: "edge",
    name: "Dissolving edge",
    about: "The page's fade, sideways: the last card breaks up into the dark, with a bigger chevron in it. All of it is the button.",
  },
  { design: "glow", name: "Round of dots", about: "A bigger chevron in a round of dark dots, thinning out over the cards' edge." },
  { design: "tile", name: "Dotted square", about: "The square now, a little bigger, going from gray to black in dots." },
  { design: "margin", name: "Beside the cards", about: "Only a bigger chevron, off the cards, with nothing behind it." },
  { design: "heading", name: "Beside the heading", about: "Bigger chevrons either side of Related, off the cards altogether." },
];

const ALL: { design: AllDesign; name: string; about: string }[] = [
  { design: "now", name: "Before", about: "Words, then a small chevron." },
  { design: "big", name: "Big chevron", about: "The chevron first, three times the size." },
  { design: "rise", name: "Rising dots", about: "Brighter blue rising from the bottom, the chevron in the corner." },
  { design: "dissolve", name: "Dissolving card", about: "It breaks up into the page, the way the chevron points. On the site only where there are too few cards to scroll." },
  { design: "gray", name: "Gray to black", about: "The page's own fade, corner to corner." },
  { design: "picture", name: "Like the others", about: "Laid out as the other cards are, a chevron for its picture." },
];

/** A test page: how the related carousel's arrows look, and the card it ends on. */
export default async function CarouselEndsPage() {
  const page = await getContentByPath(SOURCE);
  const related = page && "item" in page ? (page.related ?? []) : [];

  return (
    <PageLayout siteFrame hideRelated hideToc>
      <PageHeader title="Carousel ends" intro="The related cards' arrows, and the card they end on, in the page's own dots." />
      <Callout kind="note" title="TL;DR">
        <Paragraph>
          The arrows for the related cards, and the card the row ends on. The winner: the row breaks up into dots at its
          sides, with a big chevron over the end of them, and View all is a narrower card that does the same.
        </Paragraph>
      </Callout>
      <Paragraph>
        Every row works: click its arrow through to the end and back. The arrows are for a mouse, so a phone shows none.
      </Paragraph>

      <H2>The arrow</H2>
      {ARROWS.map(({ design, name, about }) => (
        <section key={design} className={styles.option}>
          <H3>{name}</H3>
          <Muted>{about}</Muted>
          <FullBleed>
            <div className={styles.floor}>
              <div className={styles.column}>
                <ArrowRow design={design}>
                  <RelatedCards pages={related} all={{ label: "Notes", name: "notes", href: "/notes" }} />
                </ArrowRow>
              </div>
            </div>
          </FullBleed>
        </section>
      ))}

      <H2>The View all card</H2>
      <FullBleed>
        <div className={styles.floor}>
          <ul className={styles.cards}>
            {ALL.map(({ design, name, about }) => (
              <li key={design} className={styles.card}>
                <AllCard design={design} />
                <H3 className={styles.name}>{name}</H3>
                <Muted>{about}</Muted>
              </li>
            ))}
          </ul>
        </div>
      </FullBleed>
    </PageLayout>
  );
}
