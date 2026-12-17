import { Info, Lightbulb, MessageSquareWarning, OctagonAlert, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import styles from "./callout.module.css";

// Each kind's name and icon: GitHub's alerts' five, with the icons GitHub uses for them
const KINDS = {
  note: { name: "Note", Icon: Info },
  tip: { name: "Tip", Icon: Lightbulb },
  important: { name: "Important", Icon: MessageSquareWarning },
  warning: { name: "Warning", Icon: TriangleAlert },
  caution: { name: "Caution", Icon: OctagonAlert },
};

export type CalloutKind = keyof typeof KINDS;

const isKind = (kind: unknown): kind is CalloutKind => typeof kind === "string" && kind in KINDS;

/**
 * A callout: something set apart from the text that the reader mustn't miss, as a note, tip, important point, warning
 * or caution. Its label is the kind's icon and name, or a title in place of the name. A body writes one as
 * `<aside data-kind="warning" title="…">` or GitHub's `> [!WARNING]`; both render as this. It holds any blocks,
 * spaced as on the page.
 */
export function Callout({
  kind,
  title,
  children,
  className,
}: {
  /** note, tip, important, warning or caution; note when it's missing or not one of them */
  kind?: string;
  /** Shown in place of the kind's name */
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const known = isKind(kind) ? kind : "note";
  const { name, Icon } = KINDS[known];
  return (
    // data-bleed: under the wide breakpoint, at the top level of a page's content, edge to edge with its text kept to
    // the column (content.css)
    <aside data-kind={known} data-bleed="padded" className={cn(styles.callout, className)}>
      <div className={styles.label}>
        <Icon aria-hidden className={styles.icon} />
        {title ? (
          <span>
            {/* a title replaces the kind's name, which a screen reader still hears first, since the icon is hidden */}
            <span className={styles.srOnly}>{name}: </span>
            {title}
          </span>
        ) : (
          <span>{name}</span>
        )}
      </div>
      <div className={styles.body}>{children}</div>
    </aside>
  );
}
