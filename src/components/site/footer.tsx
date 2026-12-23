import NextLink from "next/link";
import { CapsLabel } from "@/components/typography";
import { cn } from "@/lib/utils";
import { DotIcon } from "./dot-icon";
import { Logo3d } from "./logo-3d";
import styles from "./footer.module.css";

interface FooterLink {
  label: string;
  href: string;
}

const columns: { title: string; links: FooterLink[] }[] = [
  {
    title: "Read Stuff",
    links: [
      { label: "Notes", href: "/notes" },
      { label: "Posts", href: "/posts" },
    ],
  },
  {
    title: "My Work",
    links: [
      { label: "Projects", href: "/projects" },
      { label: "My Stack", href: "/my-stack" },
      { label: "Resume", href: "/resume" },
    ],
  },
  {
    title: "Elsewhere",
    links: [
      { label: "GitHub", href: "https://github.com/jaygriffinjay" },
      { label: "LinkedIn", href: "https://linkedin.com/in/jaygriffinjay" },
    ],
  },
  {
    title: "Other Stuff",
    links: [
      { label: "Contact", href: "/contact" },
      { label: "License", href: "https://github.com/jaygriffinjay/jaygriff-v4/blob/main/LICENSE" },
      { label: "Source", href: "https://github.com/jaygriffinjay/jaygriff-v4" },
    ],
  },
];

interface SiteFooterProps {
  /** Under a page that's a sheet on the backdrop (SiteChrome's backdrop): the sheet's edge parts them, so no rule. */
  backdrop?: boolean;
  className?: string;
}

/** The site's footer: the mark, then its links in columns, in the dot matrix look (dotted chevrons and rules, and the mono font). */
export function SiteFooter({ backdrop = false, className }: SiteFooterProps) {
  return (
    <footer className={cn(styles.footer, className)} data-backdrop={backdrop || undefined}>
      <div className={styles.inner}>
        <NextLink href="/" className={styles.brand} aria-label="Jay Griffin, home">
          <Logo3d className={styles.logo} />
        </NextLink>

        <div className={styles.columns}>
          {columns.map((column) => (
            <nav key={column.title} className={styles.column} aria-label={column.title}>
              <CapsLabel className={styles.columnTitle}>
                {column.title}
              </CapsLabel>
              {column.links.map(({ label, href }) =>
                href.startsWith("/") ? (
                  <NextLink key={href} href={href} className={styles.link}>
                    <DotIcon name="chevron" className={styles.chevron} />
                    {label}
                  </NextLink>
                ) : (
                  <a
                    key={href}
                    href={href}
                    className={styles.link}
                    target="_blank"
                    rel="noopener noreferrer me"
                  >
                    <DotIcon name="chevron" className={styles.chevron} />
                    {label}
                  </a>
                ),
              )}
            </nav>
          ))}
        </div>
      </div>
    </footer>
  );
}
