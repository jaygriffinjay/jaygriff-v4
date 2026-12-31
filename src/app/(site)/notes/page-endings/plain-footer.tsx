import NextLink from "next/link";
import { DotIcon, type DotIconName } from "@/components/site/dot-icon";
import { Logo3d } from "@/components/site/logo-3d";
import styles from "./plain-footer.module.css";

const LINKS: { label: string; href: string; icon: DotIconName }[] = [
  { label: "Contact", href: "/contact", icon: "mail" },
  { label: "GitHub", href: "https://github.com/jaygriffinjay", icon: "github" },
  { label: "LinkedIn", href: "https://linkedin.com/in/jaygriffinjay", icon: "linkedin" },
  { label: "My Stack", href: "/my-stack", icon: "laptop" },
  { label: "Source", href: "/source", icon: "code" },
  { label: "License", href: "/license", icon: "copyright" },
];

/** The site's footer as it was before the hills: the logo over the links. `ruled` has the dotted line it had on top, and
 * `linksOnly` leaves out the logo, for when it's in the hills */
export function PlainFooter({ ruled, linksOnly }: { ruled?: boolean; linksOnly?: boolean }) {
  return (
    <div className={styles.footer} data-ruled={ruled || undefined} data-links-only={linksOnly || undefined}>
      {!linksOnly && <Logo3d className={styles.logo} />}
      <div className={styles.links}>
        {LINKS.map(({ label, href, icon }) => (
          <NextLink key={href} href={href} className={styles.link}>
            <DotIcon name={icon} />
            {label}
          </NextLink>
        ))}
      </div>
    </div>
  );
}
