import { SiteFooter } from "./footer";
import { SiteNav } from "./nav";
import { Navbar } from "./navbar";
import styles from "./site-chrome.module.css";

/**
 * The navbar across the top (navbar.tsx), the page frame, then the footer. The bar stays stuck on a phone, as its
 * header, and scrolls away with the page from the wide breakpoint up; only the notes, which work more like an app,
 * keep it stuck at every width. With `backdrop`, the frame is a sheet on a darker gradient backdrop, where the window
 * has room round it.
 */
export function SiteChrome({ backdrop = false, children }: { backdrop?: boolean; children: React.ReactNode }) {
  return (
    <>
      <Navbar stuck="phone" className={styles.navbar} />
      <div className={styles.shell} data-backdrop={backdrop || undefined}>
        {/* on a phone, where the navbar has no room for its links, they run in a row at the top of the page instead,
            scrolling away with it */}
        <SiteNav className={styles.phoneNav} />
        {children}
      </div>
      <SiteFooter backdrop={backdrop} />
    </>
  );
}
