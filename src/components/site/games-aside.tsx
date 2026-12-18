import Image from "next/image";
import NextLink from "next/link";
import { H2 } from "@/components/typography";
import { getContentByPath, htmlFile, listContent } from "@/lib/goatboat";
import { Artifact } from "./artifact";
import { RandomGame, type RandomGameOption } from "./random-game";
import styles from "./games-aside.module.css";

// Which artifacts count as games, as on /games
const TAG = "browser-games";
const SHOWN = 3;
// How many games the Random chip goes round, the shown ones included
const POOL = 10;

/** The list in a random order. Outside the component: it runs on the server, once per visit, where a new order each
 * time is the point; React's rule against randomness while rendering is about client components drawing differently
 * from one render to the next. */
function shuffled<T>(list: T[]): T[] {
  return [...list].sort(() => Math.random() - 0.5);
}

/** "Play a game?": three of my games picked at random on each visit. A screenshot plays its game fullscreen right here; a name goes to its page; Random, in the corner, plays one of a
 * bigger shuffled pool, a different one each time. The heading goes to every game. Nothing if goatboat fails. */
export async function GamesAside() {
  const games = (await listContent({ type: "artifact", tag: TAG }).catch(() => [])).filter((g) => g.cover);
  if (!games.length) return null;
  // A shuffled pool: the first few shown, all of them in the Random chip's rotation
  const pool = shuffled(games).slice(0, POOL);
  const picked = pool.slice(0, SHOWN);
  // The list doesn't carry each game's html file, so only the pool's games are asked for it
  const pages = await Promise.all(pool.map((g) => getContentByPath(g.path).catch(() => null)));
  const srcOf = (i: number) => {
    const page = pages[i];
    return page && !("redirectTo" in page) ? htmlFile(page.item.assets)?.url : undefined;
  };
  // Random starts past the ones on show, so its first game is one you haven't seen here
  const random: RandomGameOption[] = [...pool.keys()]
    .map((i) => (i + SHOWN) % pool.length)
    .flatMap((i) => {
      const src = srcOf(i);
      const game = pool[i];
      return src ? [{ src, title: game.title, description: game.description, path: game.path }] : [];
    });

  return (
    <section aria-labelledby="games-heading" className={styles.box}>
      {/* The heading with the chip opposite it above the feed; beside the feed the chip moves to the bottom right */}
      <div className={styles.header}>
        <H2 id="games-heading" className={styles.heading}>
          <NextLink href="/games" className={styles.headingLink}>
            Play a game?
          </NextLink>
        </H2>
        {random.length > 0 && <RandomGame games={random} className={styles.more} />}
      </div>
      <ul className={styles.grid}>
        {picked.map((game, i) => {
          const shot = (
            // Keyed though it isn't a list item itself: made inside this map, React checks it for a key wherever it lands
            <Image
              key={game.id}
              src={game.cover!.url}
              alt=""
              width={320}
              height={200}
              sizes="(min-width: 56rem) 7rem, 33vw"
              unoptimized={game.cover!.url.endsWith(".svg")}
              className={styles.shot}
            />
          );
          const src = srcOf(i);
          return (
            <li key={game.id} className={styles.game}>
              <div className={styles.shotBox}>
                {src ? (
                  <Artifact src={src} title={game.title} description={game.description} href={game.path} poster={shot} />
                ) : (
                  <NextLink href={game.path} tabIndex={-1} aria-hidden="true">
                    {shot}
                  </NextLink>
                )}
              </div>
              <NextLink href={game.path} className={styles.title}>
                {game.title}
              </NextLink>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
