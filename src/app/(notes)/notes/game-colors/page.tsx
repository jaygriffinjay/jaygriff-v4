// goatboat: f551fb80-c642-453e-b730-1f5020282946
import Image from "next/image";
import { Paragraph } from "@/components/typography";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { listContent } from "@/lib/goatboat";
import { glassColors, type GlassColors } from "@/lib/image-colors";
import styles from "./page.module.css";

/** The hand-made palettes /games hands out by position, as they are there */
const PALETTES: Omit<GlassColors, "glow">[] = [
  { top: "oklch(0.42 0.17 295)", bottom: "oklch(0.25 0.11 280)", accent: "oklch(0.88 0.1 300)" },
  { top: "oklch(0.45 0.1 195)", bottom: "oklch(0.26 0.07 215)", accent: "oklch(0.9 0.09 185)" },
  { top: "oklch(0.5 0.13 65)", bottom: "oklch(0.29 0.09 40)", accent: "oklch(0.93 0.11 85)" },
  { top: "oklch(0.45 0.15 12)", bottom: "oklch(0.26 0.1 350)", accent: "oklch(0.9 0.08 15)" },
  { top: "oklch(0.46 0.13 145)", bottom: "oklch(0.26 0.08 165)", accent: "oklch(0.92 0.12 140)" },
  { top: "oklch(0.45 0.14 258)", bottom: "oklch(0.25 0.1 268)", accent: "oklch(0.9 0.08 250)" },
  { top: "oklch(0.45 0.18 335)", bottom: "oklch(0.26 0.12 320)", accent: "oklch(0.9 0.09 340)" },
  { top: "oklch(0.5 0.15 35)", bottom: "oklch(0.28 0.1 20)", accent: "oklch(0.92 0.09 45)" },
];

/** A palette as a card's colours: its glow is the palette's own top and bottom, since it has no screenshot to sample */
const flat = (p: Omit<GlassColors, "glow">): GlassColors => ({ ...p, glow: [p.top, p.top, p.bottom, p.bottom] });

type Card = { id: string; title: string; shot: { url: string; width: number; height: number }; colors: GlassColors };

/** The same cards as /games (without the playable artifact), each with the colours given it */
function Wall({ cards }: { cards: Card[] }) {
  return (
    <ul className={styles.wall}>
      {cards.map(({ id, title, shot, colors }) => (
        <li
          key={id}
          className={styles.card}
          style={
            {
              "--card-top": colors.top,
              "--card-bottom": colors.bottom,
              "--card-accent": colors.accent,
              "--glow-tl": colors.glow[0],
              "--glow-tr": colors.glow[1],
              "--glow-bl": colors.glow[2],
              "--glow-br": colors.glow[3],
            } as React.CSSProperties
          }
        >
          <Image src={shot.url} alt="" width={shot.width} height={shot.height} sizes="20rem" className={styles.shot} />
          <div className={styles.text}>
            <span className={styles.name}>{title}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Game colours: a test page of /games' glass frames coloured by position (now) and by sampling each game's screenshot. */
export default async function GameColorsPage() {
  const feed = (await listContent({ type: "artifact", tag: "browser-games" })).filter((item) => item.cover);
  const sampled = await Promise.all(feed.map((item) => glassColors(item.cover!.url)));
  const shot = (i: number) => {
    const { url, width, height } = feed[i].cover!;
    return { url, width: width ?? 1280, height: height ?? 720 };
  };

  const now: Card[] = feed.map((item, i) => ({
    id: item.id,
    title: item.title,
    shot: shot(i),
    colors: flat(PALETTES[i % PALETTES.length]),
  }));
  const next: Card[] = feed.map((item, i) => ({
    id: item.id,
    title: item.title,
    shot: shot(i),
    colors: sampled[i] ?? flat(PALETTES[i % PALETTES.length]),
  }));

  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        Each game's glass is tinted from its own screenshot: the colour of the top half to the colour of the bottom half,
        sampled on the server from a small copy of the picture, then kept in the range the hand-made palettes use so the
        name reads on it. A game whose screenshot can't be fetched falls back to its palette.
      </Paragraph>
      <h2 className={styles.heading}>Now: palettes by position</h2>
      <Wall cards={now} />
      <h2 className={styles.heading}>Sampled from the screenshots</h2>
      <Wall cards={next} />
    </PageLayout>
  );
}
