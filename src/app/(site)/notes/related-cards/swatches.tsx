import { Text } from "@/components/typography";
import { colorsOf } from "./patterns";
import styles from "./swatches.module.css";

/** What each colour of a pattern stands for */
export function Swatches({ of }: { of: Record<string, { name: string; hue: number; gray?: boolean }> }) {
  return (
    <ul className={styles.swatches}>
      {Object.values(of).map((color) => {
        const { top, bottom, accent } = colorsOf(color);
        return (
          <li key={color.name}>
            <Text
              className={styles.swatch}
              style={{ "--top": top, "--bottom": bottom, "--accent": accent } as React.CSSProperties}
            >
              {color.name}
            </Text>
          </li>
        );
      })}
    </ul>
  );
}
