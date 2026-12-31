import { RelatedCards } from "@/components/site/related-cards";
import { Text } from "@/components/typography";
import { Trail } from "./trail";
import styles from "./heading-row.module.css";

export type HeadingDesign = "center" | "left" | "trail" | "card" | "side" | "big" | "bigger" | "standing";

const ALL = { label: "Notes", name: "notes", href: "/notes" };

/** The real related cards, with their heading in one of the places. The two that are in the row itself have no room beside
 * the cards in a narrow window, so there the heading is over the first card */
export function HeadingRow({ design, pages }: { design: HeadingDesign; pages: React.ComponentProps<typeof RelatedCards>["pages"] }) {
  const inRow = design === "card" || design === "side";

  return (
    <div className={styles.row} data-design={design}>
      <div className={styles.top} data-in-row={inRow || undefined}>
        <Text className={styles.heading}>Related</Text>
        {design === "trail" && <Trail className={styles.trail} />}
      </div>
      <RelatedCards
        pages={pages}
        all={ALL}
        className={styles.cards}
        lead={
          inRow && (
            <li className={design === "card" ? styles.leadCard : styles.leadSide}>
              <Text className={design === "card" ? styles.leadTitle : styles.sideTitle}>Related</Text>
            </li>
          )
        }
      />
    </div>
  );
}
