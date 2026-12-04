import type { NotesNav, NotesSection } from "@/lib/goatboat";

/** One choice in a project's subproject filter: all of its notes (slug null), or one subproject's. */
export type PartFilter = { slug: string | null; label: string; count: number };

const allPages = (nav: NotesNav) => nav.sections.flatMap((s) => s.pages);

/** All, then each subproject with notes; none for a project without subprojects. The project's own notes are in All. */
export function partFilters(nav: NotesNav): PartFilter[] {
  if (!nav.parts?.length) return [];
  const pages = allPages(nav);
  const count = (slug: string) => pages.filter((p) => p.part === slug).length;
  return [
    { slug: null, label: "All", count: pages.length },
    ...nav.parts.map((part) => ({ slug: part.slug, label: part.title, count: count(part.slug) })),
  ].filter((f) => f.slug === null || f.count > 0);
}

/** The subproject a note is filed in, or null for one filed on the project itself (or outside a family). */
export const subprojectOf = (nav: NotesNav, part: string | undefined) =>
  part && nav.parts?.some((p) => p.slug === part) ? part : null;

/** The sections with only one part's notes, leaving out any that end up empty. Null keeps everything. */
export const sectionsFor = (sections: NotesSection[], part: string | null) =>
  part === null
    ? sections
    : sections
        .map((s) => ({ ...s, pages: s.pages.filter((p) => p.part === part) }))
        .filter((s) => s.pages.length > 0);

/** What a note's part is called: its subproject's name. Undefined for the project's own notes and outside a family. */
export const partLabel = (nav: NotesNav, slug: string | undefined) =>
  nav.parts?.find((p) => p.slug === slug)?.title;
