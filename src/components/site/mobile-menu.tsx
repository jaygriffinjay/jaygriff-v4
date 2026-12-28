"use client";

import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import NextLink from "next/link";
import { Dialog } from "@base-ui/react/dialog";
import { pinHeading, useActiveHeading } from "@/hooks/use-active-heading";
import { Text } from "@/components/typography";
import type { NotesNav, TocEntry } from "@/lib/goatboat";
import type { MenuProject } from "@/lib/menu";
import { cn } from "@/lib/utils";
import { DotIcon } from "./dot-icon";
import { FullscreenLayer } from "./fullscreen";
import type { ArtifactHere, NoteHere } from "./menu-contents";
import { MenuSections } from "./menu-sections";
import { navRoutes } from "./nav";
import { NavPanel } from "./nav-panel";
import { NotesBar } from "./notes-bar";
import { WhereYouAre, type SwitcherProps } from "./project-switcher";
import { TocList } from "./table-of-contents";
import styles from "./mobile-menu.module.css";

type PageToc = { title: string; titleId: string; entries: TocEntry[] };
type PageNotes = { nav: NotesNav; switcher: SwitcherProps };

// The menu lives in the navbar, but the title, headings, notes, project and artifact belong to each page, so pages report
// them here
const MenuContext = createContext<{
  artifact: ArtifactHere | null;
  setArtifact: (artifact: ArtifactHere | null) => void;
  project: MenuProject | null;
  setProject: (project: MenuProject | null) => void;
  title: string | null;
  setTitle: (title: string | null) => void;
  toc: PageToc | null;
  setToc: (toc: PageToc | null) => void;
  notes: PageNotes | null;
  setNotes: (notes: PageNotes | null) => void;
}>({
  artifact: null,
  setArtifact: () => {},
  project: null,
  setProject: () => {},
  title: null,
  setTitle: () => {},
  toc: null,
  setToc: () => {},
  notes: null,
  setNotes: () => {},
});

export function MobileMenuProvider({ children }: { children: React.ReactNode }) {
  const [title, setTitle] = useState<string | null>(null);
  const [toc, setToc] = useState<PageToc | null>(null);
  const [notes, setNotes] = useState<PageNotes | null>(null);
  const [project, setProject] = useState<MenuProject | null>(null);
  const [artifact, setArtifact] = useState<ArtifactHere | null>(null);
  return (
    <MenuContext.Provider
      value={{ artifact, setArtifact, project, setProject, title, setTitle, toc, setToc, notes, setNotes }}
    >
      {children}
    </MenuContext.Provider>
  );
}

/** The project, game or gem whose page you're on, for the navbar's dropdowns (nav-dropdowns.tsx) to outline too. */
export function useMenuPage() {
  const { project, artifact, notes } = useContext(MenuContext);
  return { project, artifact: notes ? null : artifact };
}

/** Rendered by a project's page, so the menu can show its card as the one you're in. */
export function ReportProject({ card }: { card: MenuProject }) {
  const { setProject } = useContext(MenuContext);
  useEffect(() => {
    setProject(card);
    return () => setProject(null);
  }, [card, setProject]);
  return null;
}

/** Rendered by a game's or gem's page, so the menu can show its card first in its section. */
export function ReportArtifact({ card, section }: ArtifactHere) {
  const { setArtifact } = useContext(MenuContext);
  useEffect(() => {
    setArtifact({ card, section });
    return () => setArtifact(null);
  }, [card, section, setArtifact]);
  return null;
}

/** Rendered by a page's header (ArticleHeader), so the menu can say which page you're on. */
export function ReportTitle({ title }: { title: string }) {
  const { setTitle } = useContext(MenuContext);
  useEffect(() => {
    setTitle(title);
    return () => setTitle(null);
  }, [title, setTitle]);
  return null;
}

/** Rendered by the notes layout, and the notes homepage, so the menu has their notes button. */
export function ReportNotes({ nav, switcher }: PageNotes) {
  const { setNotes } = useContext(MenuContext);
  useEffect(() => {
    setNotes({ nav, switcher });
    return () => setNotes(null);
  }, [nav, switcher, setNotes]);
  return null;
}

/** Rendered with a page's table of contents, so the menu has its contents button. */
export function ReportToc({ title, titleId, entries }: PageToc) {
  const { setToc } = useContext(MenuContext);
  useEffect(() => {
    setToc({ title, titleId, entries });
    return () => setToc(null);
  }, [title, titleId, entries, setToc]);
  return null;
}

/** How far in from the window's sides the navbar's contents start and end, for the menu's to do the same; none measured
 * while the menu is closed */
function useNavbarEdges(open: boolean, trigger: React.RefObject<HTMLElement | null>) {
  const [edges, setEdges] = useState<{ start: number; end: number } | null>(null);
  useLayoutEffect(() => {
    const row = open && trigger.current?.closest("header")?.firstElementChild;
    if (!row) return;
    const measure = () => {
      const box = row.getBoundingClientRect();
      const { paddingLeft, paddingRight } = getComputedStyle(row);
      setEdges({
        start: box.left + parseFloat(paddingLeft),
        end: document.documentElement.clientWidth - box.right + parseFloat(paddingRight),
      });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [open, trigger]);
  return edges;
}

/**
 * The site's menu, at every width: a chevron at the navbar's end that opens a full-screen page of the site's sections,
 * each opening to something of its own (menu-sections.tsx). It's the only menu on a phone, and on a wide tablet, where
 * the navbar's links are there but their dropdowns, which need a mouse, aren't. It says where you are too: on a note,
 * inside the Notes section (its project, and its title); on a project's, game's or gem's page, first in its section,
 * outlined; on another page inside a section, over the sections (section › title).
 */
export function MobileMenu({ className }: { className?: string }) {
  const pathname = usePathname();
  return <MobileMenuContent key={pathname} pathname={pathname} className={className} />;
}

function MobileMenuContent({ pathname, className }: { pathname: string; className?: string }) {
  const { title, toc, notes, project, artifact } = useContext(MenuContext);
  const [tocOpen, setTocOpen] = useState(false);
  // Tracked here, where it keeps running while the menu is closed, so the list is already right when it opens
  const [activeId] = useActiveHeading(
    toc?.titleId ?? "",
    toc?.entries.map((entry) => entry.id) ?? [],
  );
  const [open, setOpen] = useState(false);
  const [layer, setLayer] = useState<HTMLElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const edges = useNavbarEdges(open, triggerRef);
  // A heading picked in the menu is scrolled to once the overlay has finished closing and released the page
  const pendingId = useRef<string | null>(null);
  const pendingTop = useRef(false);

  const scrollToPending = (isOpen: boolean) => {
    const id = pendingId.current;
    if (isOpen || !id) return;
    pendingId.current = null;
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#${id}`);
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    if (pendingTop.current) window.scrollTo({ top: 0, behavior });
    else document.getElementById(id)?.scrollIntoView({ behavior });
    // Every contents list marks the picked section, even if the page can't scroll it up to the reading line
    pinHeading(id);
  };

  // Picking a heading closes the menu first; the page scrolls once it has closed
  const goTo = (id: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    pendingId.current = id;
    pendingTop.current = id === toc?.titleId;
    setTocOpen(false);
    setOpen(false);
  };

  // Closing the menu closes the contents panel inside it too, so the next open starts at the menu
  const menuOpenChange = (next: boolean, details: Dialog.Root.ChangeEventDetails) => {
    // an Escape an open game took to minimize itself leaves the menu open
    if (details.reason === "escape-key" && details.event.defaultPrevented) return details.cancel();
    if (!next) setTocOpen(false);
    setOpen(next);
  };
  // A new page closes the menu by itself; this is for a link to the page you're already on
  const close = () => setOpen(false);

  // The site section you're in, and whether this is a page inside it rather than the section itself
  const section = navRoutes.find(({ href }) => href !== "/" && (pathname === href || pathname.startsWith(`${href}/`)));
  const inside = title && section && pathname !== section.href;

  // The page's own contents panel (toc-disclosure.tsx); only the jump is the menu's, so picking a heading closes the
  // menu, then scrolls once it's gone
  const contents = (className: string, trigger: React.ReactNode) =>
    toc && (
      <NavPanel
        open={tocOpen}
        onOpenChange={setTocOpen}
        triggerClassName={className}
        trigger={trigger}
        title="On this page"
        closeLabel="Close contents"
      >
        <TocList title={toc.title} titleId={toc.titleId} entries={toc.entries} activeId={activeId} goTo={goTo} />
      </NavPanel>
    );

  // Over the sections: section › page, and its contents. Not on the notes, the games and gems, or the projects (whose
  // pages report no title), which show where you are in their section
  const here = !notes && !artifact && (inside || toc) && (
    <section className={styles.here} aria-label="You're here">
      {inside && (
        <p className={styles.trail}>
          <NextLink href={section.href} className={styles.parent} onClick={close}>
            {section.label}
          </NextLink>
          <DotIcon name="chevron" className={styles.trailChevron} />
          <Text className={styles.current}>{title}</Text>
        </p>
      )}
      {contents(
        styles.button,
        <>
          <DotIcon name="list" />
          On this page
        </>,
      )}
    </section>
  );

  // On the notes, first in the Notes section, which starts open: the project, which opens its notes, and under it, as in
  // a file explorer, the note, which opens its contents. A project's own notes home has no line for the page, and
  // /notes none for a project
  const { index, unfiled } = notes?.nav.project ?? {};
  const onProjectHome = notes?.switcher.current === pathname;
  const noteName = (
    <>
      <DotIcon name={index ? "list" : "branch"} className={index ? undefined : styles.noteBranch} />
      <Text className={styles.noteTitle}>{title ?? toc?.title}</Text>
      {toc && <Text className={styles.noteDetail}>Contents</Text>}
    </>
  );
  const note: NoteHere | undefined =
    notes && (!index || toc)
      ? {
          nav: notes.nav,
          project: index ? null : notes.switcher.current,
          render: (count) => (
            <section className={styles.note} aria-label="You're here">
              {!index && (
                <NotesBar
                  nav={notes.nav}
                  switcher={notes.switcher}
                  triggerClassName={styles.noteRow}
                  trigger={
                    <>
                      <DotIcon name="folder" />
                      <Text className={styles.noteProject}>
                        {unfiled ? "More notes" : <WhereYouAre {...notes.switcher} />}
                      </Text>
                      <Text className={styles.noteDetail}>{count}</Text>
                    </>
                  }
                />
              )}
              {toc
                ? contents(styles.noteRow, noteName)
                : !onProjectHome && <div className={styles.noteRow}>{noteName}</div>}
            </section>
          ),
        }
      : undefined;

  return (
    <Dialog.Root open={open} onOpenChange={menuOpenChange} onOpenChangeComplete={scrollToPending}>
      <Dialog.Trigger ref={triggerRef} className={cn(styles.trigger, className)} aria-label="Open menu">
        <DotIcon name="chevronBold" />
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Popup className={styles.overlay}>
          <div className={styles.scroller}>
            <div
              className={styles.menu}
              style={
                edges
                  ? ({ "--menu-start": `${edges.start}px`, "--menu-end": `${edges.end}px` } as React.CSSProperties)
                  : undefined
              }
            >
              <div className={styles.top}>
                <Dialog.Title className={styles.srOnly}>Menu</Dialog.Title>
                <NextLink href="/" className={styles.name} onClick={close}>
                  Jay Griffin
                </NextLink>
                <Dialog.Close className={styles.close} aria-label="Close menu">
                  <DotIcon name="close" />
                </Dialog.Close>
              </div>
              {here}
              <FullscreenLayer value={layer}>
                <MenuSections
                  pathname={pathname}
                  note={note}
                  project={project}
                  // one filed as a note is in Notes
                  artifact={notes ? null : artifact}
                  onNavigate={close}
                />
              </FullscreenLayer>
            </div>
          </div>

          {/* where a game or gem opens from a carousel: beside the part that scrolls, not in it */}
          <div ref={setLayer} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
