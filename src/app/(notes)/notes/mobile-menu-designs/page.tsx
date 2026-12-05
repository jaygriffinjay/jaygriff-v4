// goatboat: 73873d6c-9fe8-449d-842b-b763ab97ff53
import { MenuIcon } from "lucide-react";
import { H3, Muted, Paragraph } from "@/components/typography";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { cn } from "@/lib/utils";
import styles from "./page.module.css";

function Option({
  name,
  note,
  children,
}: {
  name: string;
  note: string;
  children: React.ReactNode;
}) {
  return (
    <section className={styles.option}>
      <H3 className={styles.optionTitle}>{name}</H3>
      <Muted>{note}</Muted>
      <div className={styles.preview}>
        <div className={styles.header}>
          <span className={styles.siteName}>Jay Griffin</span>
          {children}
        </div>
      </div>
    </section>
  );
}

function DotMenu({ dotClass }: { dotClass: string }) {
  return (
    <span className={styles.dots} aria-hidden="true">
      {[0, 1, 2].map((dot) => (
        <span key={dot} className={cn(styles.dot, dotClass)} />
      ))}
    </span>
  );
}

export default function MobileMenuDesignsPage() {
  return (
    <PageLayout hideToc>
      <PageHeader />
      <Paragraph>Compare the current hamburger with three blue-dot sizes in the same header.</Paragraph>
      <div className={styles.grid}>
        <Option name="Current hamburger" note="The existing 20px icon in its 36px target.">
          <span className={styles.hamburger} aria-hidden="true">
            <MenuIcon />
          </span>
        </Option>
        <Option name="4px dots" note="Compact, subtle option.">
          <DotMenu dotClass={styles.dotSmall} />
        </Option>
        <Option name="5px dots" note="Balanced against the hamburger.">
          <DotMenu dotClass={styles.dotMedium} />
        </Option>
        <Option name="6px dots" note="Largest, still close to the icon size.">
          <DotMenu dotClass={styles.dotLarge} />
        </Option>
      </div>
    </PageLayout>
  );
}