// goatboat: 022c81f6-c4a4-4b14-8f48-56d11a504e16
import Image from "next/image";
import NextLink from "next/link";
import { FullBleed } from "@/components/layout/FullBleed";
import { Callout } from "@/components/site/callout";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { RelatedCards } from "@/components/site/related-cards";
import { H2, H3, Muted, Paragraph, Text } from "@/components/typography";
import { getContentByPath, type ContentPage } from "@/lib/goatboat";
import { projectColors } from "@/lib/note-shape";
import { LOGO_3D } from "@/lib/site-images";
import { Band } from "./band";
import styles from "./page.module.css";
import { PlainFooter } from "./plain-footer";

// Real pages, whose related cards and project colour the endings show
const GOATBOAT = "/notes/complete-proposals";
const TEMPLATE = "/notes/fullstack-template-overview";

// `between` has the hills over the footer and `end` under it, both on the darker ground. `valley` and `peak` are
// `between` with the logo in the hills: standing among them, or on the farthest
type Design = "now" | "deeper" | "project" | "hills" | "between" | "end" | "valley" | "peak";
type Source = { related: NonNullable<ContentPage["related"]>; project: string | null };

/** A page's related pages and its project */
async function sourceOf(path: string): Promise<Source> {
  const page = await getContentByPath(path);
  if (!page || !("item" in page)) return { related: [], project: null };
  return { related: page.related ?? [], project: page.item.project?.slug ?? null };
}

/** The end of a page in one design: the article's last words, the related cards and the footer */
function Ending({ design, rainbow, source }: { design: Design; rainbow?: boolean; source: Source }) {
  const tinted = design === "project";
  const grounded = design !== "now" && design !== "hills";
  return (
    <FullBleed>
      <div
        className={styles.ending}
        data-design={design}
        style={{ "--project": projectColors(source.project).top } as React.CSSProperties}
      >
        <div className={styles.column}>
          <H3>The end of the article</H3>
          <Paragraph>
            Its last paragraph, as a page would have it, so there's something for the related cards to come after. What
            happens under it is what's being compared.
          </Paragraph>
        </div>

        {grounded && <Band kind="in" className={styles.fadeIn} />}
        <div className={styles.related}>
          <div className={styles.column}>
            <Text className={styles.heading}>Related</Text>
            <RelatedCards pages={source.related} className={styles.cards} />
          </div>
        </div>
        {tinted && <Band kind="out" className={styles.fadeOut} />}
        {(design === "deeper" || design === "end") && <Band kind="in" className={styles.fadeDeeper} />}

        {(design === "hills" || design === "between") && (
          <Band kind="hills" rainbow={rainbow} className={styles.hills} />
        )}
        {(design === "valley" || design === "peak") && (
          <div className={styles.scene}>
            <Band kind="hills" rest={design === "valley" ? "near" : "far"} className={styles.sceneHills} />
            <NextLink href="/" className={styles.sceneLogo} aria-label="Jay Griffin, home">
              <Image src={LOGO_3D} alt="" width={68} height={80} className={styles.logo} />
            </NextLink>
          </div>
        )}
        <div className={styles.foot}>
          <PlainFooter ruled={design === "now"} linksOnly={design === "valley" || design === "peak"} />
          {design === "end" && <Band kind="ground" rainbow={rainbow} className={styles.end} />}
        </div>
      </div>
    </FullBleed>
  );
}

/** A test page: how a page goes from its article to the related cards to the footer. */
export default async function PageEndingsPage() {
  const [goatboat, template] = await Promise.all([sourceOf(GOATBOAT), sourceOf(TEMPLATE)]);

  return (
    <PageLayout siteFrame hideRelated hideToc>
      <PageHeader title="Page endings" intro="Ways to go from the article to the related cards to the footer." />
      <Callout kind="note" title="TL;DR">
        <Paragraph>
          The end of a page, tried nine ways, in the related cards' dots. The winner: my logo on top of the blue hills,
          now the site's footer.
        </Paragraph>
      </Callout>
      <Paragraph>
        Two dotted lines the same strength divided the end of a page, but said nothing about what was changing. These give
        each part its own background instead, or a landscape.
      </Paragraph>

      <H2>The logo in the valley</H2>
      <Muted>The logo rests on a level ledge in the near hill, the others behind it. The links are right under them.</Muted>
      <Ending design="valley" source={goatboat} />

      <H2>The logo on top of the hills</H2>
      <Muted>The same, with the ledge at the top of the farthest hill, and the logo against the sky.</Muted>
      <Ending design="peak" source={template} />

      <H2>Hills at the very bottom, rainbow</H2>
      <Muted>
        Darker for the related cards, darker again for the footer, then the hills under its links, running off the end of
        the page. In the colors of the glow at the bottom of the site's pages.
      </Muted>
      <Ending design="end" rainbow source={template} />

      <H2>Hills at the very bottom, blue</H2>
      <Muted>The same in the site's blue.</Muted>
      <Ending design="end" source={goatboat} />

      <H2>Hills over the footer, rainbow</H2>
      <Muted>Darker once, with the hills parting the related cards from the footer.</Muted>
      <Ending design="between" rainbow source={template} />

      <H2>Hills over the footer, blue</H2>
      <Muted>The same in the site's blue.</Muted>
      <Ending design="between" source={goatboat} />

      <H2>Before</H2>
      <Muted>For comparison: a line under Related and a line over the footer, on one background.</Muted>
      <Ending design="now" source={template} />

      <H2>Deeper</H2>
      <Muted>The page breaks up into dots and gets darker twice: once for the related cards, once for the footer.</Muted>
      <Ending design="deeper" source={template} />

      <H2>Project color</H2>
      <Muted>The page fades into a dark shade of its own project's color for the related cards, then back out.</Muted>
      <Ending design="project" source={template} />
      <Muted>The same on a GoatBoat page:</Muted>
      <Ending design="project" source={goatboat} />

      <H2>Hills, no darker</H2>
      <Muted>Related keeps its line, and only the footer's is swapped for the hills.</Muted>
      <Ending design="hills" source={template} />
    </PageLayout>
  );
}
