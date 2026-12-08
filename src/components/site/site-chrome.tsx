import { SiteHeader } from "./header";
import { SiteFooter } from "./footer";
import styles from "./site-chrome.module.css";

/**
 * The site's header and page frame, then the footer. Shared by the (site) and (notes) layouts. With `backdrop`, the
 * frame is a sheet on a darker gradient backdrop, where the window has room round it.
 */
export function SiteChrome({ backdrop = false, children }: { backdrop?: boolean; children: React.ReactNode }) {
  return (
    <>
      <div className={styles.shell} data-backdrop={backdrop || undefined}>
        <SiteHeader />
        {children}
      </div>
      <SiteFooter backdrop={backdrop} />
    </>
  );
}
