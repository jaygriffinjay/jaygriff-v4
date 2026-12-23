// goatboat: 1df4cb01-b21e-4d6f-98fd-53dc262eaee4
import NextLink from "next/link";
import { H2, Muted, Paragraph, Text } from "@/components/typography";
import { Callout } from "@/components/site/callout";
import { DotIcon } from "@/components/site/dot-icon";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import styles from "./page.module.css";

/** Each corner radius, in pixels, squarest first */
const corners: { radius: number; name: string; note: string }[] = [
  { radius: 0, name: "0px", note: "Square, like the dots' own grid." },
  { radius: 2, name: "2px", note: "Square, with the corner dot just off the point." },
  { radius: 4, name: "4px", note: "The corner cut by about a dot. Chosen for small links." },
  { radius: 6, name: "6px", note: "Between the two." },
  { radius: 8, name: "8px", note: "Clearly rounded. Chosen for big links." },
  { radius: 12, name: "12px", note: "Rounder, as a card is." },
];

/** A test page: the dotted box links get on hover, at different corner radii. */
export default function DottedHoverCornersPage() {
  return (
    <PageLayout>
      <PageHeader intro="The dotted box that links get on hover, at six corner radii." />
      <Callout kind="note" title="TL;DR">
        <Paragraph>
          Links on this site get a dotted box when you hover over them, and this is a test of how round its corners
          should be. Small links, like the footer's, got 4px, and big ones, like previous and next, kept 8px.
        </Paragraph>
      </Callout>
      <Paragraph>
        Each row is one radius on the two places that have the box: a footer link, which is small, and a previous or
        next link, which is big. The boxes stay on here so they can be compared. The links beside them, without a box,
        show the same one on hover.
      </Paragraph>

      <H2>The corners</H2>
      <div className={styles.rows}>
        {corners.map(({ radius, name, note }) => (
          <div key={radius} className={styles.row} style={{ "--corner": `${radius}px` } as React.CSSProperties}>
            <div className={styles.about}>
              <Text className={styles.name}>{name}</Text>
              <Muted>{note}</Muted>
            </div>

            <div className={styles.links}>
              <NextLink href="/projects" className={styles.link}>
                <DotIcon name="chevron" />
                Projects
              </NextLink>
              <NextLink href="/my-stack" className={styles.link} data-on>
                <DotIcon name="chevron" />
                My Stack
              </NextLink>
              <NextLink href="/resume" className={styles.link}>
                <DotIcon name="chevron" />
                Resume
              </NextLink>
            </div>

            <NextLink href="/notes" className={styles.next} data-on>
              <span className={styles.text}>
                <Text className={styles.label}>Next</Text>
                <span>A title that goes over two lines or so</span>
              </span>
              <DotIcon name="chevronBold" />
            </NextLink>
          </div>
        ))}
      </div>
    </PageLayout>
  );
}
