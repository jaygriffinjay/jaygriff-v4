import NextLink from "next/link";
import { Text } from "@/components/typography";
import { cn } from "@/lib/utils";
import { DotIcon } from "./dot-icon";
import styles from "./step-links.module.css";

/** A row for a previous and a next StepLink: previous at the left edge, next at the right. */
export function StepLinks({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn(styles.row, className)}>{children}</div>;
}

type StepLinkProps = {
  direction: "prev" | "next";
  href: string;
  /** Small line over the title, e.g. "Previous". */
  label: string;
  /** Where the link goes. */
  title: string;
  rel?: "prev" | "next";
};

/** A link to the previous or next page, in the dot matrix look: a dotted chevron, the label, and the destination's title. A dotted box shows round it on hover. */
export function StepLink({ direction, href, label, title, rel }: StepLinkProps) {
  return (
    <NextLink href={href} rel={rel} className={cn(styles.item, styles[direction])}>
      <DotIcon name="chevronBold" className={styles.arrow} />
      <span className={styles.text}>
        <Text className={styles.label}>{label}</Text>
        <span className={styles.title}>{title}</span>
      </span>
    </NextLink>
  );
}
