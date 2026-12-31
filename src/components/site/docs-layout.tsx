import { cn } from "@/lib/utils";
import { PageBody } from "@/components/layout/PageBody";
import type { NotesNav } from "@/lib/goatboat";
import { getCurrentPage } from "@/lib/page-meta";
import { DotFade } from "./dot-fade";
import { DotIcon } from "./dot-icon";
import { SiteFooter } from "./footer";
import { ReportNotes } from "./mobile-menu";
import { NotesBar } from "./notes-bar";
import { NotesList } from "./notes-list";
import { NotesLayoutKeys, NotesLayoutSwitches } from "./notes-settings";
import { PageTocButton } from "./page-toc";
import { ProjectSwitcher, type SwitcherOption } from "./project-switcher";
import { RelatedPages } from "./related-pages";
import { SiteNav } from "./nav";
import { Navbar } from "./navbar";
import type { TocEntry } from "@/lib/goatboat";
import styles from "./docs-layout.module.css";

interface DocsLayoutProps {
  children: React.ReactNode;
  /** The sidebar's list, behind a button below the wide breakpoint: the note's project notes, or null (the 404). */
  nav: NotesNav | null;
  /** What the sidebar's switcher says you're reading. */
  home: { label: string; href: string };
  /** The switcher's projects: every one with notes. */
  projects: SwitcherOption[];
  /** The switcher option you're in, or null when it's none of them (an unfiled note, the 404). */
  current: string | null;
  /** The right rail: the page's contents, or a page's own aside. */
  aside?: React.ReactNode;
  /** Where the aside goes below the width that fits it beside the article. */
  asideOnMobile: "top" | "bottom";
  /** Keep the aside in the flow instead of pinned while scrolling. */
  stickyAside: boolean;
  /** Just the "On this page" button, at every width, in place of the right rail. */
  tocButton?: { title: string; entries: TocEntry[] };
  background?: React.ReactNode;
  outsideTree?: boolean;
  hideRelated?: boolean;
  className?: string;
}

/**
 * The notes' documentation layout: a navigation sidebar down the left edge, and beside it a bar with the
 * site name and nav over the article and its contents rail. On a phone the sidebar and the contents open
 * from buttons under the bar instead. On a wider screen the layout button in the bar can hide the sidebar and the rail, which
 * then open from the same buttons. PageLayout hands every page under /notes/ to this.
 */
export async function DocsLayout({
  children,
  nav,
  home,
  projects,
  current,
  aside,
  asideOnMobile,
  stickyAside,
  tocButton,
  background,
  outsideTree,
  hideRelated,
  className,
}: DocsLayoutProps) {
  const switcher = { label: home.label, current, projects, nav };
  const related = !outsideTree && !hideRelated && Boolean((await getCurrentPage())?.related?.length);
  const asideBlock = aside && (
    // data-run-out-stop: a gallery's slides, which run on past the column, stop short of the rail when it's beside them
    // (media-gallery.tsx)
    <div className={styles.rail} data-sticky={stickyAside ? undefined : "false"} data-run-out-stop="">
      {aside}
    </div>
  );

  return (
    <div className={cn(styles.docs, className)}>
      {/* the phone menu gets the project's notes button too */}
      {nav && <ReportNotes nav={nav} switcher={switcher} />}
      <aside className={styles.sidebar} aria-label="Notes navigation">
        {/* the same height as the bar beside it, so their bottom lines run on as one */}
        <div className={styles.sidebarHead}>
          <ProjectSwitcher {...switcher} />
        </div>
        {nav && (
          <div className={styles.sidebarList}>
            <NotesList nav={nav} />
          </div>
        )}      </aside>

      {/* data-docs and data-rail: for the gutter variant (globals.css) */}
      <div className={styles.body} data-docs="" data-rail={aside ? "" : undefined}>
        {/* the site's navbar, over the article and its rail; from the wide breakpoint up it has a button for the layout's switches */}
        <Navbar layout={<NotesLayoutSwitches rail={Boolean(aside)} />} />
        <NotesLayoutKeys />
        {/* on a phone, where the navbar has no room for its links, they run in a row under it instead, scrolling away
            with the page, as on site pages */}
        <SiteNav className={styles.phoneNav} />

        <div
          className={cn(
            styles.content,
            aside && styles.contentWithRail,
            aside && asideOnMobile === "top" && styles.railTop,
          )}
        >
          {(nav || tocButton) && (
            <div className={cn(styles.buttons, !tocButton && styles.buttonsOnlyNotes)}>
              {nav && (
                <div className={styles.notesButton}>
                  <NotesBar nav={nav} switcher={switcher} />
                </div>
              )}
              {tocButton && <PageTocButton title={tocButton.title} entries={tocButton.entries} />}
            </div>
          )}
          {asideOnMobile === "top" && asideBlock}
          <main className={styles.main}>
            <PageBody>{children}</PageBody>
            {/* the article is over, before the related pages (/notes/article-ends has the other marks tried) */}
            {related && <DotIcon name="end" className={styles.mark} />}
          </main>
          {asideOnMobile === "bottom" && asideBlock}
          {background && <div className={styles.background}>{background}</div>}
        </div>

        {/* the page breaks up into a darker floor, which the related pages and the footer stand on */}
        <DotFade className={styles.fade} />
        <div className={styles.floor}>
          {related && (
            <div className={styles.end}>
              <RelatedPages grounded />
            </div>
          )}
          <SiteFooter className={styles.footer} />
        </div>
      </div>
    </div>
  );
}
