"use client";

import { useState } from "react";
import { Dices } from "lucide-react";
import { cn } from "@/lib/utils";
import { Artifact } from "./artifact";
import styles from "./random-game.module.css";

export type RandomGameOption = { src: string; title: string; description: string | null; path: string };

/**
 * A chip that opens one of my games fullscreen, picked at random: the games aside's way in. The games come shuffled
 * from the server, so the first press plays the first; each time a game is closed, the next press plays the next one
 * along, round and round.
 */
export function RandomGame({ games, className }: { games: RandomGameOption[]; className?: string }) {
  const [index, setIndex] = useState(0);
  const game = games[index % games.length];
  return (
    // As wide as the chip only, since Fullscreen's invisible opener covers the whole box
    <div className={cn(styles.opener, className)}>
      <Artifact
        key={game.path}
        src={game.src}
        title={game.title}
        description={game.description}
        href={game.path}
        onExpandedChange={(expanded) => !expanded && setIndex(index + 1)}
        poster={
          <span className={styles.chip}>
            <Dices aria-hidden="true" className={styles.icon} />
            Random
          </span>
        }
      />
    </div>
  );
}
