// goatboat: c322db63-0d24-452c-9668-1b4e8b823327
import { H2, H3, Muted, Paragraph } from "@/components/typography";
import { Callout } from "@/components/site/callout";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { ParticleTitle, SITE_DOTS, type DotGrid } from "@/components/site/particle-title";
import { FACES, type Face } from "./fonts";
import styles from "./page.module.css";

/** The bio card's dots: closer and fuller than the headings' */
const CARD_DOTS: DotGrid = { gap: 3, dot: 0.42, alpha: 1 };

/** The fonts, the likeliest first */
const fonts: { id: keyof typeof FACES; name: string; note: string; card?: { gap: number; dots: number } }[] = [
  { id: "jersey15", name: "Jersey 15", note: "Heavy strokes, as the name has now, with clear steps on the curves: the nearest to a blocky version of it." },
  { id: "jersey10", name: "Jersey 10 (chosen)", note: "The same style with bigger blocks, so it's blockier and a little lighter. On the card its blocks are two dots across, so it's bigger there than the others.", card: { gap: 3, dots: 2 } },
  { id: "geistPixel", name: "Geist Pixel", note: "The pixel version of Geist, the font the headings have now. Thin strokes and fine blocks: each is one dot." },
  { id: "pixelify", name: "Pixelify Sans", note: "Big blocks and square, rounded-off shapes. The a looks a lot like an o." },
  { id: "silkscreen", name: "Silkscreen Bold", note: "Wide and all capitals, from early web buttons." },
  { id: "pressStart", name: "Press Start 2P", note: "The arcade one. Wide, so it comes out smaller to fit." },
  { id: "tiny5", name: "Tiny5", note: "Capitals only five blocks tall: the biggest blocks here." },
  { id: "micro5", name: "Micro 5", note: "Also five blocks tall, and narrower." },
  { id: "vt323", name: "VT323", note: "An old terminal's letters: thin strokes, evenly spaced." },
  { id: "dotGothic", name: "DotGothic16", note: "A 16-pixel game font: thin, one-block strokes." },
];

/** The same letters, about the same size, with their blocks made of more and smaller dots */
const blocks: { dots: number; gap: number; name: string }[] = [
  { dots: 1, gap: 8, name: "One dot" },
  { dots: 2, gap: 4, name: "Two by two" },
  { dots: 3, gap: 3, name: "Three by three" },
  { dots: 4, gap: 2, name: "Four by four" },
];

/** The font for the titles inside, as the custom properties ParticleTitle reads */
const faceStyle = (face: Face) =>
  ({ "--particle-title-font": face.family, "--particle-title-weight": face.weight }) as React.CSSProperties;

/** My name at the home page's size and at the bio card's; with no font, as both were, in Geist */
function Samples({ face, card }: { face?: Face; card?: { gap: number; dots: number } }) {
  const style = face ? faceStyle(face) : undefined;
  return (
    <>
      <div className={styles.big} style={style}>
        <ParticleTitle text="Jay Griffin" grid={face ? { dot: 0.4, alpha: 1, pixel: face.pixel } : SITE_DOTS} />
      </div>
      <div className={styles.sheet} style={style}>
        {/* in a box of its own, as the title measures its room from its parent, padding and all */}
        <div>
          <ParticleTitle
            text="Jay Griffin"
            grid={
              face
                ? { ...CARD_DOTS, gap: card?.gap ?? CARD_DOTS.gap, pixel: { ...face.pixel, dots: card?.dots } }
                : { ...CARD_DOTS, threshold: 0.12, sizeByCover: true }
            }
          />
        </div>
        <Paragraph className={styles.subtitle}>Webdev</Paragraph>
      </div>
    </>
  );
}

/** Pixel font designs: a test page. */
export default function PixelFontDesignsPage() {
  return (
    <PageLayout siteFrame hideToc hideRelated>
      <PageHeader
        title="Pixel font designs"
        meta={false}
        intro="My name in dots, with blocky pixel fonts as the shape the dots fill."
      />
      <Callout kind="note" title="TL;DR">
        <Paragraph>
          My name in dots, tried in ten blocky pixel fonts. The winner: Jersey 10, now the site's page titles
          too.
        </Paragraph>
      </Callout>
      <Paragraph>
        Each font is drawn twice: at the home page heading's size, then at the bio card's, on a piece of the card. Every
        block of a letter is a whole number of dots, so the edges stay square.
      </Paragraph>

      <section className={styles.option}>
        <H3 className={styles.optionName}>Before: Geist</H3>
        <Muted>What the site's dotted headings are in, to compare: smooth letters, with smaller dots at the edges.</Muted>
        <Samples />
      </section>

      <H2 className={styles.groupName}>Fonts</H2>
      {fonts.map((font) => (
        <section key={font.id} className={styles.option}>
          <H3 className={styles.optionName}>{font.name}</H3>
          <Muted>{font.note}</Muted>
          <Samples face={FACES[font.id]} card={font.card} />
        </section>
      ))}

      <H2 className={styles.groupName}>Dots in a block</H2>
      <Muted>Jersey 10 at about the same size, with each block made of more and smaller dots.</Muted>
      {blocks.map((block) => (
        <section key={block.dots} className={styles.option}>
          <H3 className={styles.optionName}>{block.name}</H3>
          <div className={styles.big} style={faceStyle(FACES.jersey10)}>
            <ParticleTitle
              text="Jay Griffin"
              grid={{ gap: block.gap, dot: 0.42, alpha: 1, pixel: { ...FACES.jersey10.pixel, dots: block.dots } }}
            />
          </div>
        </section>
      ))}
    </PageLayout>
  );
}
