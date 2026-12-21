import { cn } from "@/lib/utils";
import { getCurrentNotes, getNotesIndexNav, getNotesSwitcher, getProjectNotesNav } from "@/lib/notes";
import { currentPath, getCurrentPage, isDocsPath, projectNotesSlug, requireVisible } from "@/lib/page-meta";
import { PageBody } from "@/components/layout/PageBody";
import { DocsLayout } from "./docs-layout";
import { NotesBar } from "./notes-bar";
import { NotesAside, notesHome } from "./notes-aside";
import { SiteNav } from "./nav";
import { PageToc, PageTocButton } from "./page-toc";
import { PrevNext } from "./prev-next";
import { RelatedPages } from "./related-pages";
import type { TocEntry } from "@/lib/goatboat";
import styles from "./page-layout.module.css";

interface PageLayoutProps {
  children: React.ReactNode;
  /** Full-bleed page background rendered behind the content panel. */
  background?: React.ReactNode;
  /** Page-specific side column: a sticky right rail on desktop. */
  aside?: React.ReactNode;
  /** Keep the page-specific aside in document flow instead of pinning it during scroll. */
  stickyAside?: boolean;
  /** Hide the shared site navigation row on pages with their own primary controls. */
  hideNav?: boolean;
  /** Where the aside goes when the page is one column: above the article (a table of contents) or below it. */
  asideOnMobile?: "top" | "bottom";
  /** For pages with no place in the tree (the 404): no related pages or prev/next. */
  outsideTree?: boolean;
  /** Section index pages list their children instead, so they turn related pages off. */
  hideRelated?: boolean;
  /** Pages whose headings aren't worth navigating (a short bio) turn the automatic table of contents off. */
  hideToc?: boolean;
  /** Instead of a side column, just the "On this page" button under the nav, at every width, listing these entries. */
  tocButton?: { title: string; entries: TocEntry[] };
  /** A note laid out as a site page rather than in the notes' documentation layout: for a note that mocks a site page
   * (/notes/mock-project-page), whose route sits in (site) for the site's header and footer. */
  siteFrame?: boolean;
  className?: string;
}

// A page without its own aside gets a table of contents from the headings goatboat holds for it
const MIN_AUTO_TOC = 2;

export async function PageLayout({
  children,
  background,
  aside: ownAside,
  stickyAside = true,
  hideNav = false,
  asideOnMobile: ownAsideOnMobile = "bottom",
  outsideTree,
  hideRelated,
  hideToc,
  tocButton,
  siteFrame,
  className,
}: PageLayoutProps) {
  // The 404 page renders at the requested path, so it must not check that path again
  if (!outsideTree) await requireVisible();
  const item = outsideTree || ownAside || hideToc || tocButton ? null : (await getCurrentPage())?.item;
  const autoToc = item?.toc && item.toc.length >= MIN_AUTO_TOC ? item : null;
  // Notes have a documentation layout of their own, where the contents fit beside the article only on a wider screen
  const path = await currentPath();
  const docs = isDocsPath(path) && !siteFrame;
  const aside =
    ownAside ??
    (autoToc && <PageToc title={autoToc.title} entries={autoToc.toc!} collapseBelow={docs ? "rail" : "wide"} />);
  const asideOnMobile = ownAside ? ownAsideOnMobile : "top";
  const notes = outsideTree ? null : await getCurrentNotes();

  if (docs) {
    // The index lists the projects; a note, or a project's notes home, that project's notes; anything else (the 404) leads back to every note
    const index = path === "/notes";
    const slug = projectNotesSlug(path);
    const projectNav = notes?.nav ?? (slug ? await getProjectNotesNav(slug) : null);
    const indexNav = await getNotesIndexNav();
    const nav = index ? indexNav : projectNav;
    const home = projectNav ? notesHome(projectNav) : { label: index ? "All notes" : "Notes", href: "/notes" };
    // The switcher checks the collection you're in: every note on the index, else your project, unless it's the unfiled catch-all
    const current = index ? "/notes" : projectNav && !projectNav.project.unfiled ? home.href : null;
    return (
      <DocsLayout
        nav={nav}
        home={home}
        projects={await getNotesSwitcher()}
        current={current}
        notesButton={index ? indexNav : projectNav}
        aside={aside}
        asideOnMobile={asideOnMobile}
        stickyAside={stickyAside}
        tocButton={tocButton}
        background={background}
        outsideTree={outsideTree}
        hideRelated={hideRelated}
        className={className}
      >
        {children}
      </DocsLayout>
    );
  }

  // data-run-out-stop: a gallery's slides, which run on past the column, stop short of it when it's beside them
  // (media-gallery.tsx)
  const asideBlock = aside && (
    <div className={styles.aside} data-sticky={stickyAside ? undefined : "false"} data-run-out-stop="">
      {aside}
    </div>
  );

  return (
    <div
      className={cn(
        styles.columns,
        aside && styles.columnsWithAside,
        aside && notes && styles.columnsWithNotes,
        notes && styles.columnsWithNotesAside,
        className,
      )}
    >
      {/* the shell's CSS looks for data-notes-aside to widen the frame for it */}
      {notes && (
        <div className={styles.notesAside} data-notes-aside>
          <NotesAside nav={notes.nav} />
        </div>
      )}
      <div className={cn(styles.panel, aside && styles.panelWithAside)}>
        {!hideNav && (
          <div className={styles.navRow}>
            <SiteNav />
          </div>
        )}
        {(notes || tocButton) && (
          <div className={cn(styles.notes, !tocButton && styles.notesOnlyButton)}>
            {notes && (
              <div className={styles.notesButton}>
                <NotesBar nav={notes.nav} />
              </div>
            )}
            {tocButton && <PageTocButton title={tocButton.title} entries={tocButton.entries} />}
          </div>
        )}
        {asideOnMobile === "top" && asideBlock}
        <main className={cn(styles.main, aside && asideOnMobile === "top" && styles.mainUnderAside)}>
          <PageBody>{children}</PageBody>
          {!outsideTree && !hideRelated && <RelatedPages />}
          {!outsideTree && <PrevNext />}
        </main>
        {asideOnMobile === "bottom" && asideBlock}
      </div>
        {background && <div className={styles.background}>{background}</div>}
    </div>
  );
}
