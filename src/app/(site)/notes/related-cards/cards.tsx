import NextLink from "next/link";
import { Text } from "@/components/typography";
import { formatDate } from "@/lib/dates";
import styles from "./cards.module.css";
import type { Effect, Ramp } from "./effects";
import { Picture } from "./picture";

/** A card's dark gradient, the light colour of its title, and the colours its picture is drawn in */
export type Colors = { top: string; bottom: string; accent: string; ramp: Ramp };

export type Card = {
  path: string;
  title: string;
  description: string | null;
  publishedAt: string | null;
  /** its picture's file, which has a shape but no colour (effects.ts) */
  picture: string;
  /** draw the picture in this effect, whatever the page's switch is on */
  effect?: Effect;
  colors: Colors;
};

/** Pages as cards on a gradient of their own colours, with their picture fading into it: the menu's card
 * (menu-contents.tsx), with room for a note's longer title, and its date */
export function Cards({ cards }: { cards: Card[] }) {
  return (
    <ul className={styles.cards}>
      {cards.map(({ path, title, description, publishedAt, picture, effect, colors }) => (
        <li key={`${path} ${effect}`} className={styles.item}>
          <NextLink
            href={path}
            className={styles.card}
            style={
              {
                "--card-top": colors.top,
                "--card-bottom": colors.bottom,
                "--card-accent": colors.accent,
              } as React.CSSProperties
            }
          >
            <Picture src={picture} ramp={colors.ramp} effect={effect} />
            <span className={styles.text}>
              <Text className={styles.title}>{title}</Text>
              {description && <Text className={styles.description}>{description}</Text>}
              {publishedAt && <Text className={styles.date}>{formatDate(publishedAt)}</Text>}
            </span>
          </NextLink>
        </li>
      ))}
    </ul>
  );
}
