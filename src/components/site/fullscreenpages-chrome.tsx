import { SiteFooter } from "./footer";
import { Navbar } from "./navbar";
import styles from "./fullscreenpages-chrome.module.css";

/** The chrome for full-screen pages (the (fullscreenpages) group): the navbar, not stuck, so a page's own dark layers
 * cover it like the rest; then the page with no frame round it, then the footer. */
export function FullscreenPagesChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar stuck={false} />
      <main className={styles.main}>{children}</main>
      <SiteFooter />
    </>
  );
}
