// goatboat: 34dd691a-fe31-4088-8d07-a1b75f860e1e
import { FullBleed } from "@/components/layout/FullBleed";
import { Callout } from "@/components/site/callout";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { RelatedCards } from "@/components/site/related-cards";
import { H2, H3, Muted, Paragraph } from "@/components/typography";
import { getContentByPath } from "@/lib/goatboat";
import { MotionGate } from "./motion-gate";
import { MotionRow, type Advance, type Hover } from "./motion-row";
import styles from "./page.module.css";

// A real page with ten related ones
const SOURCE = "/notes/llm-component-designer";

const HOVERS: { hover: Hover; name: string; about: string }[] = [
  { hover: "ring", name: "Blue border", about: "As it was." },
  { hover: "lift", name: "Lift", about: "The card rises, with a glow of its own color under it." },
  { hover: "grow", name: "Grow", about: "The card gets a little bigger." },
  { hover: "tilt", name: "Tilt", about: "The card leans toward the mouse, wherever it is on it." },
  { hover: "shape", name: "The shape comes out", about: "The card stays put. Its picture grows up out of the top of it." },
  { hover: "light", name: "Light up", about: "Nothing moves. The card's own colors get brighter." },
  { hover: "front", name: "Step forward", about: "On the site now. The card grows, while the others step back and dim." },
];

const ADVANCES: { advance: Advance; name: string; about: string }[] = [
  { advance: "jump", name: "Jump", about: "On the site now. Straight to the next card, with nothing in between." },
  { advance: "slide", name: "Slide", about: "As it was." },
  { advance: "fold", name: "Fold", about: "Cards turn away as they go out past the side, and turn to face you as they come in." },
  { advance: "sink", name: "Sink back", about: "Cards at the sides are smaller, and come forward as they arrive." },
  { advance: "drop", name: "Drop", about: "Cards at the sides hang lower, and rise into the row." },
  { advance: "fan", name: "Fan", about: "Cards at the sides lean out, like the ends of a hand of cards." },
  { advance: "lean", name: "Lean", about: "Every card leans back as the row moves, more the faster it goes, and stands up as it stops." },
];

/** A test page: how the related cards answer a mouse, and how they move as the row advances. */
export default async function CardMotionPage() {
  const page = await getContentByPath(SOURCE);
  const related = page && "item" in page ? (page.related ?? []) : [];
  const cards = <RelatedCards pages={related} all={{ label: "Notes", name: "notes", href: "/notes" }} />;

  return (
    <PageLayout siteFrame hideRelated hideToc>
      <PageHeader title="Card motion" intro="What the related cards do under a mouse, and as their row moves." />
      <Callout kind="note" title="TL;DR">
        <Paragraph>
          What a related card does under a mouse, and how the row moves on. The winners: the card steps forward while the
          others step back, and the arrows go straight to the next card, with no motion at all.
        </Paragraph>
      </Callout>
      <Paragraph>Any hover can go with any way of advancing.</Paragraph>

      <MotionGate>
        <H2>On hover</H2>
        {HOVERS.map(({ hover, name, about }) => (
          <section key={hover} className={styles.option}>
            <H3>{name}</H3>
            <Muted>{about}</Muted>
            <FullBleed>
              <div className={styles.floor}>
                <div className={styles.column}>
                  <MotionRow hover={hover}>{cards}</MotionRow>
                </div>
              </div>
            </FullBleed>
          </section>
        ))}

        <H2>On advance</H2>
        <Paragraph>Click the arrows, or swipe: the cards follow the row, however it moves.</Paragraph>
        {ADVANCES.map(({ advance, name, about }) => (
          <section key={advance} className={styles.option}>
            <H3>{name}</H3>
            <Muted>{about}</Muted>
            <FullBleed>
              <div className={styles.floor}>
                <div className={styles.column}>
                  <MotionRow advance={advance}>{cards}</MotionRow>
                </div>
              </div>
            </FullBleed>
          </section>
        ))}
      </MotionGate>
    </PageLayout>
  );
}
