// goatboat: fb79a3b1-3f1c-4bdc-9686-51bff74697b5
import Image from "next/image";
import NextLink from "next/link";
import { H2, H4, Muted, Paragraph } from "@/components/typography";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { listContent } from "@/lib/goatboat";
import styles from "./page.module.css";

/** Each title colour as two numbers: how much of the link blue is mixed in, and how bright the grey under it is (the
 * heading's colour, mixed this much with the page's). The module makes the colour from them. */
type Mix = { blue: number; bright: number };

/** The two to compare against: the old white and the first try now on the feed */
const references: (Mix & { name: string; note: string })[] = [
  { name: "White (before)", note: "The heading colour.", blue: 0, bright: 100 },
  { name: "Steel 25% (now on the feed)", note: "A quarter of the blue, at 80% brightness.", blue: 25, bright: 80 },
];

/** Around the two liked best, grey (no blue, 75%) and steel 15% (80%): less blue, more grey, a step at a time */
const blues = [0, 5, 10, 15];
const brights = [85, 80, 75, 70];

/** Gem title colours for the home feed's galleries: a test page. */
export default async function GemTitleColorsPage() {
  const gems = (await listContent({ type: "artifact" }).catch(() => [])).filter((g) => g.cover).slice(0, 4);

  const gallery = ({ blue, bright }: Mix) => (
    <div
      className={styles.gallery}
      style={{ "--blue": `${blue}%`, "--bright": `${bright}%` } as React.CSSProperties}
    >
      {gems.map((gem) => (
        <div key={gem.id} className={styles.tile}>
          <Image
            src={gem.cover!.url}
            alt=""
            width={1280}
            height={720}
            sizes="14rem"
            unoptimized={gem.cover!.url.endsWith(".svg")}
            className={styles.image}
          />
          <H4 className={styles.tileTitle}>
            <NextLink href={gem.path} className={styles.titleLink}>
              {gem.title}
            </NextLink>
          </H4>
        </div>
      ))}
    </div>
  );

  return (
    <PageLayout hideRelated hideToc>
      <PageHeader
        title="Gem title colours"
        meta={false}
        intro="Colours for the gem titles in the home feed's galleries, so a long run of gems isn't a wall of white."
      />
      <Paragraph>
        Four of the newest gems, as a feed gallery draws them, once per colour. Each colour is the heading's grey, dimmed
        toward the page to a brightness, with some of the link blue mixed in. Hover a title for the usual blue block.
      </Paragraph>

      <section className={styles.group}>
        <H2>For reference</H2>
        {references.map((r) => (
          <div key={r.name} className={styles.option}>
            <p className={styles.optionName}>{r.name}</p>
            <Muted>{r.note}</Muted>
            {gallery(r)}
          </div>
        ))}
      </section>

      {blues.map((blue) => (
        <section key={blue} className={styles.group}>
          <H2>{blue === 0 ? "Grey, no blue" : `Steel, ${blue}% blue`}</H2>
          {brights.map((bright) => (
            <div key={bright} className={styles.option}>
              <p className={styles.optionName}>
                {blue}% blue, {bright}% bright
                {blue === 0 && bright === 75 && " (Grey, liked)"}
                {blue === 15 && bright === 80 && " (Steel 15%, liked)"}
              </p>
              {gallery({ blue, bright })}
            </div>
          ))}
        </section>
      ))}
    </PageLayout>
  );
}
