import NextLink from "next/link";
import { cn } from "@/lib/utils";
import { PageBody } from "@/components/layout/PageBody";
import type { NotesNav } from "@/lib/goatboat";
import { SiteFooter } from "./footer";
import { MobileMenu, ReportNotes } from "./mobile-menu";
import { NotesBar } from "./notes-bar";
import { NotesList } from "./notes-list";
import { NotesSettings } from "./notes-settings";
import { SiteNav } from "./nav";
import { PageTocButton } from "./page-toc";
import { PrevNext } from "./prev-next";
import { ProjectSwitcher, type SwitcherOption } from "./project-switcher";
import { RelatedPages } from "./related-pages";
import type { TocEntry } from "@/lib/goatboat";
import styles from "./docs-layout.module.css";

interface DocsLayoutProps {
  children: React.ReactNode;
  /** The sidebar's list: the note's project notes, the index's projects, or null (the 404). */
  nav: NotesNav | null;
  /** What the sidebar's switcher says you're reading. */
  home: { label: string; href: string };
  /** The switcher's projects: every one with notes. */
  projects: SwitcherOption[];
  /** The switcher option you're in, or null when it's none of them (an unfiled note, the 404). */
  current: string | null;
  /** The sidebar's list behind a button below the wide breakpoint: a note's project notes, or the index's projects. */
  notesButton: NotesNav | null;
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
 * from buttons under the bar instead. On a wider screen the menu in the bar can hide the sidebar and the rail, which
 * then open from the same buttons. PageLayout hands every page under /notes/ to this.
 */
export function DocsLayout({
  children,
  nav,
  home,
  projects,
  current,
  notesButton,
  aside,
  asideOnMobile,
  stickyAside,
  tocButton,
  background,
  outsideTree,
  hideRelated,
  className,
}: DocsLayoutProps) {
  const switcher = { label: home.label, current, projects, nav: notesButton };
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
      {notesButton && <ReportNotes nav={notesButton} switcher={switcher} />}
      <aside className={styles.sidebar} aria-label="Notes navigation">
        {/* the same height as the bar beside it, so their bottom lines run on as one */}
        <div className={styles.sidebarHead}>
          <ProjectSwitcher {...switcher} />
        </div>
        {nav && (
          <div className={styles.sidebarList}>
            <NotesList nav={nav} />
          </div>
        )}
      </aside>

      <div className={styles.body}>
        <header className={styles.topbar}>
          <div className={styles.topbarInner}>
            <NextLink href="/" className={styles.name}>
              Jay Griffin
            </NextLink>
            <SiteNav className={styles.nav} />
            {/* the menu: the phone's full-screen one below the wide breakpoint, the layout's switches from there up */}
            <MobileMenu footer={<SiteFooter />} className={styles.menu} />
            <NotesSettings rail={Boolean(aside)} className={styles.menu} />
          </div>
        </header>

        <div
          className={cn(
            styles.content,
            aside && styles.contentWithRail,
            aside && asideOnMobile === "top" && styles.railTop,
          )}
        >
          {(notesButton || tocButton) && (
            <div className={cn(styles.buttons, !tocButton && styles.buttonsOnlyNotes)}>
              {notesButton && (
                <div className={styles.notesButton}>
                  <NotesBar nav={notesButton} switcher={switcher} />
                </div>
              )}
              {tocButton && <PageTocButton title={tocButton.title} entries={tocButton.entries} />}
            </div>
          )}
          {asideOnMobile === "top" && asideBlock}
          <main className={styles.main}>
            <PageBody>{children}</PageBody>
            {!outsideTree && !hideRelated && <RelatedPages />}
            {!outsideTree && <PrevNext />}
          </main>
          {asideOnMobile === "bottom" && asideBlock}
          {background && <div className={styles.background}>{background}</div>}
        </div>

        <SiteFooter />
      </div>
    </div>
  );
}
