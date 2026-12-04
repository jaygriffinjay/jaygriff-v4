import { cache } from "react";
import { getNotesNav, listNotes, listProjects, type NotesNav, type NotesPage, type Project } from "@/lib/goatboat";
import { getCurrentPage, visibleProjects } from "@/lib/page-meta";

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
 * The /notes index's sidebar and the project switcher: every top-level project with live notes, its own or its
 * subprojects', by title, each leading to its notes front page (which holds its subprojects' notes too). Shaped like a
 * project's notes nav so the same list draws it. Unfiled notes have no project to list; the index table shows them.
 */
export const getNotesIndexNav = cache(async (): Promise<NotesNav | null> => {
  try {
    const [notes, all] = await Promise.all([listNotes(), listProjects()]);
    const withNotes = new Set(notes.flatMap((note) => (note.project ? [note.project.slug] : [])));
    const projects = visibleProjects(all);
    const listed = (p: Project) => withNotes.has(p.slug) || projects.some((c) => c.parentId === p.id && withNotes.has(c.slug));
    const pages = projects
      .filter((p) => !p.parentId && listed(p))
      .sort((a, b) => a.title.localeCompare(b.title))
      .map((p) => ({ path: `/notes/${p.slug}`, title: p.title, description: null }));
    return {
      project: { slug: "notes", title: "Notes", tagline: null },
      sections: pages.length ? [{ slug: "projects", title: "Projects", pages }] : [],
    };
  } catch (err) {
    console.error(err);
    return null;
  }
});

/** Every page in nav order, each with its section, so prev/next can run across sections. Given a part, only its pages. */
export const notesSequence = (nav: NotesNav, part?: string) =>
  nav.sections.flatMap((section) =>
    section.pages.filter((page) => !part || page.part === part).map((page) => ({ ...page, section })),
  );

/** Where a project's notes start: its first page. */
export const notesStart = (nav: NotesNav): NotesPage | undefined => nav.sections[0]?.pages[0];
