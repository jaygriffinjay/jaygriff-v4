// goatboat: efb2c888-d6c6-422e-a3b6-6ffb2f59b4ae
import Image from "next/image";
import NextLink from "next/link";
import { H2, H3, Muted, Paragraph } from "@/components/typography";
import { Callout } from "@/components/site/callout";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { ParticleImage, type DotStyle } from "@/components/site/particle-image";
import { PORTRAIT_DOTS } from "@/lib/portrait-dots";
import { PORTRAIT, PORTRAIT_PHOTO } from "@/lib/site-images";
import { CURRENT_DOTS, PHOTO_DOTS } from "./photos";
import styles from "./page.module.css";

/** The ways to draw the portrait, each with what's different about it */
const options: { id: string; name: string; note: string; style: DotStyle }[] = [
  { id: "halftone", name: "Halftone", note: "A 4px grid, each dot as big as that spot of the photo is light, cropped round.", style: { round: true } },
  { id: "honeycomb", name: "Honeycomb halftone", note: "The same with every other row shifted half a step, as print screens are.", style: { round: true, stagger: true } },
  { id: "fine", name: "Fine (chosen)", note: "3px apart: more dots, more of the face.", style: { round: true, gap: 3 } },
  { id: "coarse", name: "Coarse", note: "6px apart: fewer, bigger dots, the face only just there.", style: { round: true, gap: 6 } },
  { id: "alpha", name: "By opacity", note: "Every dot the same size, the photo's light in how strongly each one shows.", style: { round: true, mode: "alpha" } },
  { id: "light", name: "Light only", note: "Dots only where the photo is light, the darks left empty: starker, more like a stencil.", style: { round: true, mode: "threshold" } },
  { id: "square", name: "Square", note: "The halftone uncropped, the whole square photo.", style: {} },
];

/** The portrait the site had before, for comparison */
const OLD_PORTRAIT = "https://assets.jaygriff.com/img/b7ec570396834b48.jpg";

/** The photos tried, as dots */
const photos = [
  { id: "current", name: "Old photo", note: "The portrait the site had: a light background round a dark figure.", dots: CURRENT_DOTS },
  { id: "new", name: "New photo", note: "A square crop on my face, turned level, the field behind it left in.", dots: PHOTO_DOTS },
  { id: "cutout", name: "New photo, cut out (chosen)", note: "The same with the background cut away, so only I am dots.", dots: PORTRAIT_DOTS },
];

/** Portrait dots: a test page. */
export default function PortraitDotsPage() {
  const dots = PORTRAIT_DOTS;

  return (
    <PageLayout siteFrame hideToc hideRelated>
      <PageHeader
        title="Portrait dots"
        meta={false}
        intro="My portrait drawn as dots, like the main sections' titles, for the home page."
      />
      <Callout kind="note" title="TL;DR">
        <Paragraph>
          My portrait for the home page, drawn as dots like the main sections' titles. The winner: a new photo, turned
          level and cut out so only I am dots, drawn in the Fine style, 3px apart. A picture of those dots is now my
          portrait everywhere else.
        </Paragraph>
      </Callout>
      <Paragraph>
        A photo drawn as blue dots, each one showing how light that spot is. The old photo hid my face at this size,
        so first a new one, cropped on my face and then cut out; the styles below draw the cut-out. Push works as on the titles: run the pointer over a portrait. See it on the home page itself on{" "}
        <NextLink href="/notes/mock-home-page" className={styles.link}>
          the mock home page
        </NextLink>
        .
      </Paragraph>

      <section className={styles.option}>
        <H3 className={styles.optionName}>The photos</H3>
        <Muted>The old portrait, the new photo cut out, and the picture of its dots that is now my portrait.</Muted>
        <div className={styles.sizes}>
          <Image src={OLD_PORTRAIT} alt="The old portrait" width={240} height={240} quality={100} className={styles.photo} />
          <Image src={PORTRAIT_PHOTO} alt="The new photo, cut out" width={240} height={240} quality={100} className={styles.photo} />
          <Image src={PORTRAIT} alt="The portrait in dots" width={240} height={240} quality={100} className={styles.photo} />
        </div>
      </section>

      <H2 className={styles.groupName}>Which photo</H2>
      {photos.map((option) => (
        <section key={option.id} className={styles.option}>
          <H3 className={styles.optionName}>{option.name}</H3>
          <Muted>{option.note}</Muted>
          <div className={styles.sizes}>
            <ParticleImage dots={option.dots} width={240} style={{ round: true }} label="Jay Griffin, in dots" />
            <ParticleImage dots={option.dots} width={160} style={{ round: true }} label="Jay Griffin, in dots" />
          </div>
        </section>
      ))}

      <H2 className={styles.groupName}>Dotted, from the cut-out</H2>
      {options.map((option) => (
        <section key={option.id} className={styles.option}>
          <H3 className={styles.optionName}>{option.name}</H3>
          <Muted>{option.note}</Muted>
          <div className={styles.sizes}>
            <ParticleImage dots={dots} width={240} style={option.style} label="Jay Griffin, in dots" />
            <ParticleImage dots={dots} width={160} style={option.style} label="Jay Griffin, in dots" />
          </div>
        </section>
      ))}
    </PageLayout>
  );
}
