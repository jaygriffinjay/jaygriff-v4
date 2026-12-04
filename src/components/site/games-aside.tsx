import Image from "next/image";
import NextLink from "next/link";
import { getContentByPath, listContent } from "@/lib/goatboat";
import { Artifact } from "./artifact";
import styles from "./games-aside.module.css";

// Which artifacts count as games, as on /games
const TAG = "browser-games";
const SHOWN = 3;

/** "Play a game?": three of my games picked at random on each visit. A screenshot plays its game fullscreen right here; a name goes to its page. Nothing if goatboat fails. */
export async function GamesAside() {
  const games = (await listContent({ type: "artifact", tag: TAG }).catch(() => [])).filter((g) => g.cover);
  if (!games.length) return null;
  const picked = [...games].sort(() => Math.random() - 0.5).slice(0, SHOWN);
  // The list doesn't carry each game's html file, so only the picked ones are asked for it
  const pages = await Promise.all(picked.map((g) => getContentByPath(g.path).catch(() => null)));
  const srcOf = (i: number) => {
    const page = pages[i];
    return page && !("redirectTo" in page)
      ? page.item.assets.find((a) => a.kind === "html" && a.role === "hero")?.url
      : undefined;
  };

  return (
    <section aria-labelledby="games-heading" className={styles.box}>
      <h2 id="games-heading" className={styles.heading}>
        <NextLink href="/games" className={styles.headingLink}>
          Play a game?
        </NextLink>
      </h2>
      <ul className={styles.grid}>
        {picked.map((game, i) => {
          const shot = (
            <Image
              src={game.cover!.url}
              alt=""
              width={320}
              height={200}
              sizes="(min-width: 56rem) 7rem, 12rem"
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
      <NextLink href="/games" className={styles.all}>
        All {games.length} games →
      </NextLink>
    </section>
  );
}
