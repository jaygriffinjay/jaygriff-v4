import { cn } from "@/lib/utils";
import styles from "./menu-dots.module.css";

/** The site's menu mark: three dots in a row, in the button's colour. 5px dots (/notes/mobile-menu-designs) */
export function MenuDots({ className }: { className?: string }) {
  return (
    <span className={cn(styles.dots, className)} aria-hidden="true">
      {[0, 1, 2].map((dot) => (
        <span key={dot} className={styles.dot} />
      ))}
    </span>
  );
}
