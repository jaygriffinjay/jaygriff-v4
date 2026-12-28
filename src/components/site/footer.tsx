import NextLink from "next/link";
import { cn } from "@/lib/utils";
import { DotIcon, type DotIconName } from "./dot-icon";
import { Logo3d } from "./logo-3d";
import styles from "./footer.module.css";

/** What the navbar's own links don't say. They're in the menu and the dropdowns too, but only once one is opened, so
 * these are the ones a search engine finds */
const links: { label: string; href: string; icon: DotIconName }[] = [
  { label: "Contact", href: "/contact", icon: "mail" },
  { label: "GitHub", href: "https://github.com/jaygriffinjay", icon: "github" },
  { label: "LinkedIn", href: "https://linkedin.com/in/jaygriffinjay", icon: "linkedin" },
  { label: "My Stack", href: "/my-stack", icon: "laptop" },
  { label: "Source", href: "/source", icon: "code" },
  { label: "License", href: "/license", icon: "copyright" },
];

interface SiteFooterProps {
  /** Under a page that's a sheet on the backdrop (SiteChrome's backdrop): the sheet's edge parts them, so no rule. */
  backdrop?: boolean;
  className?: string;
}

/** The site's footer: the mark, then a row of links the navbar doesn't name, each after its icon, the menu's
 * (/notes/footer-links compares the options). */
export function SiteFooter({ backdrop = false, className }: SiteFooterProps) {
  return (
    <footer className={cn(styles.footer, className)} data-backdrop={backdrop || undefined}>
      <div className={styles.inner}>
        <NextLink href="/" className={styles.brand} aria-label="Jay Griffin, home">
          <Logo3d className={styles.logo} />
        </NextLink>

        <nav className={styles.links} aria-label="Footer">
          {links.map(({ label, href, icon }) =>
            href.startsWith("/") ? (
              <NextLink key={href} href={href} className={styles.link}>
                <DotIcon name={icon} />
                {label}
              </NextLink>
            ) : (
              <a key={href} href={href} className={styles.link} target="_blank" rel="noopener noreferrer me">
                <DotIcon name={icon} />
                {label}
              </a>
            ),
          )}
        </nav>
      </div>
    </footer>
  );
}
