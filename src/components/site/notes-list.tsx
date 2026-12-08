"use client";

import { useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import NextLink from "next/link";
import { CapsLabel, H3 } from "@/components/typography";
import { useShownPart } from "@/hooks/use-shown-part";
import type { NotesNav } from "@/lib/goatboat";
import { partFilters, partLabel, sectionsFor } from "@/lib/parts";
import { revealIn, scrollBox } from "@/lib/scroll-box";
import { cn } from "@/lib/utils";
import { SteadyLabel } from "./steady-label";
import styles from "./notes-list.module.css";

// Where each project's list was scrolled, kept across pages: each page draws the sidebar afresh, which would start it at the top
const scrolledTo = new Map<string, number>();

/**
 * Every section of a project's notes and its pages, with the page being read marked. Shared by the notes panel and the
 * notes aside. Opens where you left it scrolled, and if the page being read is out of view, centres it, so a page
 * picked far down the list is still in sight on the next page. Only the list's own box scrolls, never the page.
 * A project with subprojects shows the same notes as the page: on its notes home, the ones its project cards filter
 * to; on a note, the notes of the part that note is in.
 * `roomy` is for the modal, which has the room the sidebar lacks: each section's name is a heading, not a small caps
 * label, and the pages are at body size.
 */
export function NotesList({ nav, roomy = false }: { nav: NotesNav; roomy?: boolean }) {
  const pathname = usePathname();
  const list = useRef<HTMLElement>(null);
  const filters = partFilters(nav);
  const part = useShownPart(nav);
  const key = `${nav.project.slug}:${part ?? "all"}`;

  useLayoutEffect(() => {
    const el = list.current;
    const box = el && scrollBox(el);
    if (!el || !box) return;
    box.scrollTop = scrolledTo.get(key) ?? 0;
    const current = el.querySelector('[aria-current="page"]');
    if (current) revealIn(box, current);
    scrolledTo.set(key, box.scrollTop);
    const remember = () => scrolledTo.set(key, box.scrollTop);
    box.addEventListener("scroll", remember, { passive: true });
    return () => box.removeEventListener("scroll", remember);
  }, [key, pathname]);

  return (
    <nav
      ref={list}
      aria-label={`${nav.project.title} notes`}
      className={styles.sections}
      data-roomy={roomy || undefined}
    >
      {/* Which part's notes these are, only on the project's notes home, where its cards filter them; on a note the
          switcher already names the subproject */}
      {filters.length > 0 && pathname === `/notes/${nav.project.slug}` && (
        <p className={styles.showing}>{part ? partLabel(nav, part) : "All"}</p>
      )}
      {sectionsFor(nav.sections, part).map((s) => (
        <section key={s.slug}>
          {roomy ? (
            <H3 className={styles.groupTitle}>{s.title}</H3>
          ) : (
            <h3 className={styles.groupHeading}>
              <CapsLabel>{s.title}</CapsLabel>
            </h3>
          )}
          <ul className={styles.pages}>
            {s.pages.map((page) => {
              const current = page.path === pathname;
              return (
                <li key={page.path} className={cn(page.sub && styles.sub)}>
                  <NextLink
                    href={page.path}
                    className={cn(styles.page, current && styles.pageCurrent)}
                    aria-current={current ? "page" : undefined}
                  >
                    <SteadyLabel text={page.title} />
                  </NextLink>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </nav>
  );
}
