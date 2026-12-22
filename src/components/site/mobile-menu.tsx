"use client";

import { createContext, useContext, useEffect, useRef, useState, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import NextLink from "next/link";
import { Dialog } from "@base-ui/react/dialog";
import { ListIcon, XIcon } from "lucide-react";
import { pinHeading, useActiveHeading } from "@/hooks/use-active-heading";
import { CapsLabel } from "@/components/typography";
import type { NotesNav, TocEntry } from "@/lib/goatboat";
import { cn } from "@/lib/utils";
import { BreadcrumbTrail, type Crumb } from "./breadcrumb-trail";
import { MenuDots } from "./menu-dots";
import { NavPanel } from "./nav-panel";
import { SiteNav } from "./nav";
import { NotesBar } from "./notes-bar";
import type { SwitcherProps } from "./project-switcher";
import { TocList } from "./table-of-contents";
import styles from "./mobile-menu.module.css";
import tocStyles from "./toc-disclosure.module.css";

type PageToc = { title: string; titleId: string; entries: TocEntry[] };
type PageNotes = { nav: NotesNav; switcher: SwitcherProps };

// The menu lives in the header (root layout), but the headings, breadcrumbs, header and notes belong to each page, so pages report them here
const MenuContext = createContext<{
  toc: PageToc | null;
  setToc: (toc: PageToc | null) => void;
  crumbs: Crumb[] | null;
  setCrumbs: (crumbs: Crumb[] | null) => void;
  header: React.ReactNode;
  setHeader: (header: React.ReactNode) => void;
  notes: PageNotes | null;
  setNotes: (notes: PageNotes | null) => void;
}>({
  toc: null,
  setToc: () => {},
  crumbs: null,
  setCrumbs: () => {},
  header: null,
  setHeader: () => {},
  notes: null,
  setNotes: () => {},
});

export function MobileMenuProvider({ children }: { children: React.ReactNode }) {
  const [toc, setToc] = useState<PageToc | null>(null);
  const [crumbs, setCrumbs] = useState<Crumb[] | null>(null);
  const [header, setHeader] = useState<React.ReactNode>(null);
  const [notes, setNotes] = useState<PageNotes | null>(null);
  return (
    <MenuContext.Provider value={{ toc, setToc, crumbs, setCrumbs, header, setHeader, notes, setNotes }}>
      {children}
    </MenuContext.Provider>
  );
}

/** Rendered by an article's header (ArticleHeader) with a copy of itself, so the menu shows the very same header, reachable however far down the page you are. */
export function ReportHeader({ header }: { header: React.ReactNode }) {
  const { setHeader } = useContext(MenuContext);
  useEffect(() => {
    setHeader(header);
    return () => setHeader(null);
  }, [header, setHeader]);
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

/** Rendered with a page's breadcrumbs so the header's menu shows the same trail. */
export function ReportCrumbs({ crumbs }: { crumbs: Crumb[] }) {
  const { setCrumbs } = useContext(MenuContext);
  useEffect(() => {
    setCrumbs(crumbs);
    return () => setCrumbs(null);
  }, [crumbs, setCrumbs]);
  return null;
}

/** Rendered with a page's table of contents so the header's menu lists the same title and headings. */
export function ReportToc({ title, titleId, entries }: PageToc) {
  const { setToc } = useContext(MenuContext);
  useEffect(() => {
    setToc({ title, titleId, entries });
    return () => setToc(null);
  }, [title, titleId, entries, setToc]);
  return null;
}

/** Menu button (three dots) that opens a full-screen overlay with the page's headings and the footer. Phone-only unless `always`, for a header with no nav links of its own. */
export function MobileMenu({
  footer,
  className,
  always,
}: {
  footer?: React.ReactNode;
  className?: string;
  always?: boolean;
}) {
  const pathname = usePathname();
  return <MobileMenuContent key={pathname} footer={footer} className={className} always={always} />;
}

function MobileMenuContent({
  footer,
  className,
  always,
}: {
  footer?: React.ReactNode;
  className?: string;
  always?: boolean;
}) {
  const { toc, crumbs, header, notes } = useContext(MenuContext);
  const [tocOpen, setTocOpen] = useState(false);
  // Tracked here, where it keeps running while the menu is closed, so the list is already right when it opens
  const [activeId] = useActiveHeading(
    toc?.titleId ?? "",
    toc?.entries.map((entry) => entry.id) ?? [],
  );
  const [open, setOpen] = useState(false);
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
  const menuOpenChange = (next: boolean) => {
    if (!next) setTocOpen(false);
    setOpen(next);
  };

  // Past the wide breakpoint (56rem, set in globals.css) the hamburger is hidden, so the overlay can't stay open
  useEffect(() => {
    if (always) return;
    const wide = window.matchMedia("(min-width: 56rem)");
    const closeIfWide = () => wide.matches && setOpen(false);
    wide.addEventListener("change", closeIfWide);
    return () => wide.removeEventListener("change", closeIfWide);
  }, [always]);

  return (
    <Dialog.Root open={open} onOpenChange={menuOpenChange} onOpenChangeComplete={scrollToPending}>
      <Dialog.Trigger className={cn(styles.trigger, !always && styles.phoneOnly, className)} aria-label="Open menu">
        <MenuDots />
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Popup className={styles.overlay}>
          <div className={styles.top}>
            <Dialog.Title className={styles.srOnly}>Menu</Dialog.Title>
            <NextLink href="/" className={styles.name} onClick={() => setOpen(false)}>
              Jay Griffin
            </NextLink>
            <Dialog.Close className={styles.close} aria-label="Close menu">
              <XIcon aria-hidden="true" />
            </Dialog.Close>
          </div>

          <div>
            <SiteNav />
            {crumbs && <BreadcrumbTrail crumbs={crumbs} />}
          </div>

          {/* a note's notes and contents buttons, then its own header (the very component on the page), in the page's order under the bar on a phone: all there however far down you are */}
          {(notes || (header && toc)) && (
            <div className={styles.buttons}>
              {notes && <NotesBar nav={notes.nav} switcher={notes.switcher} />}
              {toc && header && (
                // The page's own contents button and panel; only the jump is the menu's, so picking a heading closes the menu, then scrolls once it's gone
                <NavPanel
                  open={tocOpen}
                  onOpenChange={setTocOpen}
                  triggerClassName={tocStyles.toggleAlways}
                  trigger={
                    <>
                      <ListIcon aria-hidden="true" className={tocStyles.toggleIcon} />
                      On this page
                    </>
                  }
                  // As the page's own contents panel (toc-disclosure.tsx): the list's first entry is already the page's title
                  title="On this page"
                  closeLabel="Close contents"
                >
                  <TocList title={toc.title} titleId={toc.titleId} entries={toc.entries} activeId={activeId} goTo={goTo} />
                </NavPanel>
              )}
            </div>
          )}
          {header && (
            <section className={styles.page} aria-label="This page">
              {header}
            </section>
          )}

          {toc && !header && (
            <section className={styles.toc}>
              <h2 className={styles.tocHeading}>
                <CapsLabel>On this page</CapsLabel>
              </h2>
              <TocList title={toc.title} titleId={toc.titleId} entries={toc.entries} activeId={activeId} goTo={goTo} />
            </section>
          )}

          {footer && <div className={styles.footer}>{footer}</div>}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
