// goatboat: e8573f5c-59ce-4783-8f5e-c24226406a77
import { FullBleed } from "@/components/layout/FullBleed";
import { Callout } from "@/components/site/callout";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { H2, Muted, Paragraph } from "@/components/typography";
import { getContentByPath } from "@/lib/goatboat";
import { HeadingRow, type HeadingDesign } from "./heading-row";
import styles from "./page.module.css";

// A real page with ten related ones
const SOURCE = "/notes/llm-component-designer";

const DESIGNS: { design: HeadingDesign; name: string; about: string }[] = [
  {
    design: "center",
    name: "Centered",
    about: "As it was. Before the first click, the cards lean right and it doesn't.",
  },
  { design: "left", name: "Over the first card", about: "In line with the first whole card, where the row starts." },
  { design: "big", name: "Big", about: "The same place, twice the size." },
  { design: "bigger", name: "Bigger", about: "Three times the size." },
  {
    design: "standing",
    name: "Standing on the cards",
    about: "Bigger still and darker, with its feet on the cards, as the logo stands on the hills. Every letter is whole.",
  },
  {
    design: "trail",
    name: "With a trail of dots",
    about: "The same place, with dots running on over the cards and thinning out, the way the row goes.",
  },
  {
    design: "card",
    name: "The first card",
    about:
      "The row opens on Related and closes on View all, the same card at both ends. It fills the empty side at the start, and scrolls away with the rest.",
  },
  {
    design: "side",
    name: "Up the side",
    about:
      "On the related cards now. On its side in the empty space before the first card, halfway down. It scrolls away too, making room for the cards that dissolve there.",
  },
];

/** A test page: where the related cards' heading goes, now that the row only looks centered once it's scrolled. */
export default async function RelatedHeadingPage() {
  const page = await getContentByPath(SOURCE);
  const related = page && "item" in page ? (page.related ?? []) : [];

  return (
    <PageLayout siteFrame hideRelated hideToc>
      <PageHeader title="Related heading" intro="Where the word Related goes, over a row that starts at one side." />
      <Callout kind="note" title="TL;DR">
        <Paragraph>
          Where the related cards' heading goes, since the row starts at one side. The winner: big and on its side, in the
          empty space before the first card, or over the cards where there's no such space.
        </Paragraph>
      </Callout>
      <Paragraph>
        Every row works. Look at each before touching it, then click its arrow once, as the row looks centered from there on.
      </Paragraph>
      {DESIGNS.map(({ design, name, about }) => (
        <section key={design} className={styles.option}>
          <H2>{name}</H2>
          <Muted>{about}</Muted>
          <FullBleed>
            <div className={styles.floor}>
              <div className={styles.column}>
                <HeadingRow design={design} pages={related} />
              </div>
            </div>
          </FullBleed>
        </section>
      ))}
    </PageLayout>
  );
}
