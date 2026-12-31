// goatboat: 1c1532b5-cb52-49c3-8256-0a0a67b0481d
import { FullBleed } from "@/components/layout/FullBleed";
import { Callout } from "@/components/site/callout";
import { DotFade } from "@/components/site/dot-fade";
import { NoteShape } from "@/components/site/note-shape";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { RelatedCards } from "@/components/site/related-cards";
import { H2, H3, Muted, Paragraph, Text } from "@/components/typography";
import { getContentByPath } from "@/lib/goatboat";
import { projectColors, shapeOf } from "@/lib/note-shape";
import { Flourish, type FlourishDesign } from "./flourish";
import styles from "./page.module.css";

// A real page with ten related ones
const SOURCE = "/notes/ideas-problems-thoughts";

const DESIGNS: { design: FlourishDesign | "none" | "shape"; name: string; about: string }[] = [
  { design: "none", name: "Nothing", about: "As it is." },
  { design: "dots", name: "Three dots", about: "What books and magazines use, each dot made of dots." },
  { design: "rule", name: "Line and diamond", about: "A line fading out both ways from a small diamond." },
  { design: "wave", name: "Ripple", about: "A wave dying away to both sides." },
  { design: "sparkle", name: "Sparkle", about: "A star with a small one either side." },
  { design: "hills", name: "Small hills", about: "The hills from the footer, small enough to sit under a paragraph." },
  { design: "logo", name: "The J", about: "My logo in dots, the way magazines end an article with their own mark." },
  {
    design: "shape",
    name: "The page's own shape",
    about: "The shape this page has on its card, in its project's color, so every article ends with a different one.",
  },
];

/** A test page: a small mark in the middle for the end of an article, before the related pages. */
export default async function ArticleEndsPage() {
  const page = await getContentByPath(SOURCE);
  const item = page && "item" in page ? page : null;
  const colors = projectColors(item?.item.project?.slug ?? null);

  return (
    <PageLayout siteFrame hideRelated hideToc>
      <PageHeader title="Article ends" intro="A small mark in the middle to say an article is over, before the related pages." />
      <Callout kind="note" title="TL;DR">
        <Paragraph>
          Small marks for the end of an article, before the related pages. The winner: three dots, each made of dots.
        </Paragraph>
      </Callout>
      {DESIGNS.map(({ design, name, about }) => (
        <section key={design} className={styles.option}>
          <H2>{name}</H2>
          <Muted>{about}</Muted>
          <FullBleed>
            <div className={styles.ending}>
              <div className={styles.column}>
                <H3>The end of the article</H3>
                <Paragraph>
                  Its last paragraph, as a page would have it, so there's something for the mark to come after. It's a few
                  lines long, since a mark under one short line looks different from one under a full column of text, and
                  most articles end on a paragraph about this size.
                </Paragraph>
                {design === "shape" ? (
                  <NoteShape alone src={shapeOf(SOURCE)} dot={colors.dot} lit={colors.lit} className={styles.shape} />
                ) : (
                  design !== "none" && <Flourish design={design} className={styles.mark} />
                )}
              </div>
              <DotFade className={styles.fade} />
              <div className={styles.floor}>
                <div className={styles.related}>
                  <Text className={styles.heading}>Related</Text>
                  <RelatedCards
                    pages={item?.related ?? []}
                    all={{ label: "Notes", name: "notes", href: "/notes" }}
                    className={styles.cards}
                  />
                </div>
              </div>
            </div>
          </FullBleed>
        </section>
      ))}
    </PageLayout>
  );
}
