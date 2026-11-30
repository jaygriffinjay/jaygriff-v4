// goatboat: 760a96c5-bb5c-46a0-bdb8-784a4534930b
import Image from "next/image";
import NextLink from "next/link";
import { Artifact } from "@/components/site/artifact";
import { Title } from "@/components/typography";
import { getContentByPath, listContent } from "@/lib/goatboat";
import styles from "./page.module.css";

// Which artifacts count as games
const TAG = "browser-games";

/**
 * Each game's colours: a dark, saturated gradient that tints its card's glass (from the top to the bottom) and a light
 * accent from the same hue for its name. Saturated enough to tell the games apart even where a screenshot is mostly grey
 */
const PALETTES = [
  { top: "oklch(0.42 0.17 295)", bottom: "oklch(0.25 0.11 280)", accent: "oklch(0.88 0.1 300)" }, // violet
  { top: "oklch(0.45 0.1 195)", bottom: "oklch(0.26 0.07 215)", accent: "oklch(0.9 0.09 185)" }, // teal
  { top: "oklch(0.5 0.13 65)", bottom: "oklch(0.29 0.09 40)", accent: "oklch(0.93 0.11 85)" }, // amber
  { top: "oklch(0.45 0.15 12)", bottom: "oklch(0.26 0.1 350)", accent: "oklch(0.9 0.08 15)" }, // rose
  { top: "oklch(0.46 0.13 145)", bottom: "oklch(0.26 0.08 165)", accent: "oklch(0.92 0.12 140)" }, // green
  { top: "oklch(0.45 0.14 258)", bottom: "oklch(0.25 0.1 268)", accent: "oklch(0.9 0.08 250)" }, // blue
  { top: "oklch(0.45 0.18 335)", bottom: "oklch(0.26 0.12 320)", accent: "oklch(0.9 0.09 340)" }, // magenta
  { top: "oklch(0.5 0.15 35)", bottom: "oklch(0.28 0.1 20)", accent: "oklch(0.92 0.09 45)" }, // ember
];

/** A game's palette, by its place on the wall: each game gets a different one until there are more games than palettes. (Picking by a hash of the path kept colours stable, but gave four of seven games the same one) */
const paletteAt = (index: number) => PALETTES[index % PALETTES.length];

type Game = {
  id: string;
  path: string;
  title: string;
  description: string | null;
  src: string;
  shot: { url: string; width: number; height: number; alt: string | null };
};

/** Every published game with a screenshot and an html file, newest first. The list doesn't carry the html file, so each game's own page data is asked, as the artifacts page does. */
async function games(): Promise<Game[]> {
  const feed = await listContent({ type: "artifact", tag: TAG });
  const pages = await Promise.all(feed.map((item) => getContentByPath(item.path)));
  return feed.flatMap((item, i): Game[] => {
    const page = pages[i];
    if (!page || "redirectTo" in page || !item.cover) return [];
    const src = page.item.assets.find((a) => a.kind === "html" && a.role === "hero")?.url;
    if (!src) return [];
    const { url, width, height, alt } = item.cover;
    return [
      {
        id: item.id,
        path: item.path,
        title: item.title,
        description: item.description,
        src,
        shot: { url, width: width ?? 1280, height: height ?? 720, alt: alt ?? null },
      },
    ];
  });
}

/**
 * The games, as a masonry wall of liquid-glass cards: each a pane of glass over a blur of its own screenshot, tinted
 * with its palette, with the screenshot inset in it, the game's name in its accent, and the start of its description,
 * whose length is what makes the cards uneven. A screenshot plays its game fullscreen right here; a name goes to the
 * game's page.
 */
export default async function GamesPage() {
  const list = await games();

  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <Title className={styles.title}>Games</Title>
        <p className={styles.lead}>Little games that run in the browser. Click one to play it.</p>
      </header>
      <ul className={styles.wall}>
        {list.map((game, index) => {
          const palette = paletteAt(index);
          return (
            <li
              key={game.id}
              className={styles.card}
              style={
                {
                  "--card-top": palette.top,
                  "--card-bottom": palette.bottom,
                  "--card-accent": palette.accent,
                } as React.CSSProperties
              }
            >
              <Artifact
                src={game.src}
                title={game.title}
                description={game.description}
                href={game.path}
                poster={
                  <Image
                    src={game.shot.url}
                    alt={game.shot.alt ?? ""}
                    width={game.shot.width}
                    height={game.shot.height}
                    // one column on a phone, up to three on a wide screen
                    sizes="(min-width: 64rem) 33vw, (min-width: 42rem) 50vw, 100vw"
                    className={styles.shot}
                  />
                }
              />
              {/* the glass's backdrop: the game's own screenshot, small, blurred and saturated, so the card glows in its colours */}
              <Image src={game.shot.url} alt="" aria-hidden fill sizes="12rem" className={styles.glow} />
              <div className={styles.text}>
                <NextLink href={game.path} className={styles.name}>
                  {game.title}
                </NextLink>
                {game.description && <p className={styles.description}>{game.description}</p>}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
