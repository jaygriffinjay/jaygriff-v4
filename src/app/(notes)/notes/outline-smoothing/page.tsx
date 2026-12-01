// goatboat: 87c7fd99-2490-4353-b840-3fb57e6e8f53
import { CalendarDaysIcon, UserRoundIcon } from "lucide-react";
import { H2, InlineCode, Muted, Paragraph } from "@/components/typography";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { cn } from "@/lib/utils";
import styles from "./page.module.css";

// Ways to draw the byline chips' outline. Everything else about the chip is the real one's (byline-chips.module.css .chip)
const options = [
  { name: "A. Border, 1px", note: "What the chips use now.", className: styles.border },
  { name: "B. Inset ring, 1px", note: "A box-shadow inside the edge (Tailwind's ring-1 ring-inset). Takes no layout space, like the border.", className: styles.insetRing },
  { name: "C. Outer ring, 1px", note: "The same ring drawn just outside the edge.", className: styles.outerRing },
  { name: "D. Inset ring, 1.25px", note: "Box-shadows keep fractional widths that borders round off, which can even out a line that steps.", className: styles.insetRingWide },
  { name: "E. Border, 8px radius", note: "The current border with gentler corners, which alias less than tight ones.", className: styles.borderRound },
  { name: "F. Inset ring, softened", note: "The 1px inset ring plus a half-pixel blur of the same colour, to feather the edge.", className: styles.softRing },
  { name: "G. Border, 0.5px", note: "A hairline border; on a Retina screen it's one device pixel, on a 1x screen browsers draw it at 1px.", className: styles.borderHalf },
];

function Chips({ className }: { className: string }) {
  return (
    <div className={styles.chips}>
      <span className={cn(styles.chip, className)}>
        <UserRoundIcon aria-hidden="true" className={styles.icon} />
        Jay Griffin
      </span>
      <span className={cn(styles.chip, styles.active, className)}>
        <UserRoundIcon aria-hidden="true" className={styles.icon} />
        Jay Griffin
      </span>
      <button type="button" className={cn(styles.chip, styles.live, className)}>
        <CalendarDaysIcon aria-hidden="true" className={styles.icon} />
        Hover me
      </button>
    </div>
  );
}

/** The byline chips' blue outline drawn several ways, to see which looks smoothest on your own screen: a test page. */
export default function OutlineSmoothingPage() {
  return (
    <PageLayout hideRelated hideToc>
      <PageHeader
        meta={false}
        intro="The byline chips' blue outline drawn several ways, to find the one that looks smoothest. Smoothness depends on the screen (1x or Retina) and the browser's zoom, so judge it here, not from a screenshot."
      />
      <Paragraph>
        Each row is the real chip with only its outline changed: at rest, active (the blue it gets on hover and while
        open, held still), and a live one to hover. The styles are in <InlineCode>page.module.css</InlineCode>; the
        chips themselves are in <InlineCode>byline-chips.module.css</InlineCode>.
      </Paragraph>
      {options.map((option) => (
        <section key={option.name} className={styles.option}>
          <H2>{option.name}</H2>
          <Muted>{option.note}</Muted>
          <Chips className={option.className} />
        </section>
      ))}
    </PageLayout>
  );
}
