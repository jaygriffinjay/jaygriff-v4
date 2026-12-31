import NextLink from "next/link";
import { DotIcon } from "@/components/site/dot-icon";
import { Text } from "@/components/typography";
import styles from "./all-card.module.css";
import { Fade } from "./dots";

export type AllDesign = "now" | "big" | "rise" | "dissolve" | "gray" | "picture";

/** The card after the last, going to all of them, in one of the designs */
export function AllCard({ design }: { design: AllDesign }) {
  return (
    <NextLink href="/notes" className={styles.card} data-design={design}>
      {design === "rise" && <Fade to="bottom" className={styles.dots} />}
      {design === "dissolve" && <Fade to="dissolve" className={styles.dots} />}
      {design === "gray" && <Fade to="corner" className={styles.dots} />}
      <span className={styles.words}>
        <Text className={styles.title}>View all</Text>
        <Text className={styles.label}>Notes</Text>
      </span>
      <span className={styles.place}>
        <DotIcon name="chevronBold" className={styles.chevron} />
      </span>
    </NextLink>
  );
}
