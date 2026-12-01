import { cache } from "react";
import { getNotesNav, listNotes, type NotesNav, type NotesPage } from "@/lib/goatboat";
import { getCurrentPage } from "@/lib/page-meta";

/** The current page's project notes, when the page sits in a notes section. Null if goatboat fails, so pages still render. */
export const getCurrentNotes = cache(async () => {
  const item = (await getCurrentPage())?.item;
  if (!item?.project || !item.section) return null;
  try {
    const nav = await getNotesNav(item.project.slug);
    return nav && { nav, item };
  } catch (err) {
    console.error(err);
    return null;
  }
});

/** A project's notes nav for its notes home's sidebar. Null if goatboat fails or there's no such project, so the page still renders. */
export const getProjectNotesNav = cache(async (slug: string) => {
  try {
    return await getNotesNav(slug);
  } catch (err) {
    console.error(err);
    return null;
  }
});

/**
 * The /notes index's sidebar: every project with live notes, by title, each leading to its notes front page.
 * Shaped like a project's notes nav so the same list draws it. Unfiled notes have no project to list; the index table shows them.
 */
export const getNotesIndexNav = cache(async (): Promise<NotesNav | null> => {
  try {
    const projects = new Map<string, string>();
    for (const note of await listNotes()) if (note.project) projects.set(note.project.slug, note.project.title);
    const pages = [...projects]
      .sort(([, a], [, b]) => a.localeCompare(b))
      .map(([slug, title]) => ({ path: `/projects/${slug}/notes`, title, description: null }));
    return {
      project: { slug: "notes", title: "Notes", tagline: null },
      sections: pages.length ? [{ slug: "projects", title: "Projects", pages }] : [],
    };
  } catch (err) {
    console.error(err);
    return null;
  }
});

/** Every page in nav order, each with its section, so prev/next can run across sections. */
export const notesSequence = (nav: NotesNav) =>
  nav.sections.flatMap((section) => section.pages.map((page) => ({ ...page, section })));

/** Where a project's notes start: its first page. */
export const notesStart = (nav: NotesNav): NotesPage | undefined => nav.sections[0]?.pages[0];
