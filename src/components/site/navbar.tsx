import NextLink from "next/link";
import { cn } from "@/lib/utils";
import { SiteFooter } from "./footer";
import { NavbarLinks } from "./navbar-links";
import styles from "./navbar.module.css";

/**
 * The navbar across the top of every page: the site name at the left, then the links for as far as they fit, and the
 * menu button at the right (navbar-links.tsx). `menu` is what a layout adds to the menu from the wide breakpoint up
 * (the notes' layout switches). `stuck` keeps it at the top while the page scrolls: always (the notes), only on a
 * phone (site pages), or never (the full-screen pages). Otherwise it's the same bar in every layout, its contents in
 * the same centred column.
 */
export function Navbar({
  stuck = "always",
  menu,
  className,
}: {
  stuck?: "always" | "phone" | false;
  menu?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn(styles.bar, className)} data-stuck={stuck || undefined}>
      <div className={styles.inner}>
        <NextLink href="/" className={styles.name}>
          Jay Griffin
        </NextLink>
        <NavbarLinks menu={menu} footer={<SiteFooter />} />
      </div>
    </header>
  );
}
