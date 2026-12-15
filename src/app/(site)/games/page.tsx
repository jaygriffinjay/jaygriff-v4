// goatboat: 760a96c5-bb5c-46a0-bdb8-784a4534930b
import Image from "next/image";
import NextLink from "next/link";
import { Artifact } from "@/components/site/artifact";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { getContentByPath, htmlFile, listContent } from "@/lib/goatboat";
import { glassColors } from "@/lib/image-colors";
import styles from "./page.module.css";

// Which artifacts count as games
const TAG = "browser-games";

/** What a game's glass wears if its screenshot can't be sampled: a dark blue-violet gradient and a light accent */
const FALLBACK = { top: "oklch(0.42 0.14 275)", bottom: "oklch(0.25 0.09 270)", accent: "oklch(0.9 0.08 270)" };

type Game = {
  id: string;
  path: string;
  title: string;
  description: string | null;
  src: string;
  shot: { url: string; width: number; height: number; alt: string | null };
  /** The glass colours sampled from the screenshot: a gradient from top to bottom, and an accent for the name */
  colors: { top: string; bottom: string; accent: string };
};

/** Every published game with a screenshot and an html file, newest first. The list doesn't carry the html file, so each game's own page data is asked, as the artifacts page does. */
async function games(): Promise<Game[]> {
  const feed = await listContent({ type: "artifact", tag: TAG });
  const pages = await Promise.all(feed.map((item) => getContentByPath(item.path)));
  const colors = await Promise.all(feed.map((item) => (item.cover ? glassColors(item.cover.url) : null)));
  return feed.flatMap((item, i): Game[] => {
    const page = pages[i];
    if (!page || "redirectTo" in page || !item.cover) return [];
    const src = htmlFile(page.item.assets)?.url;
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
        colors: colors[i] ?? FALLBACK,
      },
    ];
  });
}

/**
 * The games, in the site's page frame like the other pages, as a masonry wall of liquid-glass cards: each a pane of
 * glass over a blur of its own screenshot, tinted with colours sampled from the screenshot, with the screenshot inset in it and the game's name
 * in its accent (its description is in the info panel once it's playing). A screenshot plays its game fullscreen right
 * here; a name goes to the game's page.
 */
export default async function GamesPage() {
  const list = await games();

  return (
    <PageLayout hideRelated hideToc>
      <PageHeader />
      <ul className={styles.wall}>
        {list.map((game) => {
          const palette = game.colors;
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
                    // two columns, three on a wide screen
                    sizes="(min-width: 64rem) 33vw, 50vw"
                    className={styles.shot}
                  />
                }
              />
              {/* the glass's backdrop: the game's own screenshot, small, blurred and saturated, so the card glows in its colours */}
              <span className={styles.glowClip}>
                <Image src={game.shot.url} alt="" aria-hidden fill sizes="12rem" className={styles.glow} />
              </span>
              <div className={styles.text}>
                <NextLink href={game.path} className={styles.name}>
                  {game.title}
                </NextLink>
              </div>
            </li>
          );
        })}
      </ul>
    </PageLayout>
  );
}
