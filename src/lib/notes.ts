import { cache } from "react";
import {
  getNotesNav,
  listContent,
  listNotes,
  listProjects,
  type FeedItem,
  type NotesNav,
  type NotesPage,
  type Project,
} from "@/lib/goatboat";
import { getCurrentPage, visibleProjects } from "@/lib/page-meta";
import type { SwitcherOption } from "@/components/site/project-switcher";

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

const byTitle = (a: Project, b: Project) => a.title.localeCompare(b.title);

/** Every top-level project with live notes, its own or its subprojects', by title, with the subprojects that have notes. */
const notesProjects = cache(async () => {
  const [notes, all] = await Promise.all([listNotes(), listProjects()]);
  const withNotes = new Set(notes.flatMap((note) => (note.project ? [note.project.slug] : [])));
  const projects = visibleProjects(all);
  return projects
    .filter((p) => !p.parentId)
    .map((project) => ({
      project,
      parts: projects.filter((c) => c.parentId === project.id && withNotes.has(c.slug)).sort(byTitle),
    }))
    .filter(({ project, parts }) => withNotes.has(project.slug) || parts.length > 0)
    .sort((a, b) => byTitle(a.project, b.project));
});

/** The project switcher's choices: each project's notes, and under it each subproject's filtered view. Empty if goatboat fails. */
export const getNotesSwitcher = cache(async (): Promise<SwitcherOption[]> => {
  try {
    return (await notesProjects()).map(({ project, parts }) => ({
      title: project.title,
      path: `/notes/${project.slug}`,
      parts: parts.map((c) => ({ title: c.title, path: `/notes/${project.slug}?part=${c.slug}` })),
    }));
  } catch (err) {
    console.error(err);
    return [];
  }
});

/**
 * The /notes index's projects, for the phone menu's button there: every top-level project with live notes, its own or its
 * subprojects', by title, each leading to its notes front page (which holds its subprojects' notes too), with its
 * subprojects indented under it, each leading to that front page filtered to it (as the switcher's do). Shaped like a
 * project's notes nav so the same list draws it. Unfiled notes have no project to list; the index table shows them.
 */
export const getNotesIndexNav = cache(async (): Promise<NotesNav | null> => {
  try {
    const pages = (await notesProjects()).flatMap(({ project: p, parts }) => [
      { path: `/notes/${p.slug}`, title: p.title, description: null },
      ...parts.map((c) => ({ path: `/notes/${p.slug}?part=${c.slug}`, title: c.title, description: null, sub: true })),
    ]);
    return {
      project: { slug: "notes", title: "Notes", tagline: null, index: true },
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

/** Every published note, for /tags and its tag counts: pages under /notes. The limit is the most goatboat gives in one go; without it, it stops at the newest 100 pages. */
export const listTaggedNotes = cache(async () =>
  (await listContent({ type: "page", limit: 500 })).filter((item) => item.path.startsWith("/notes/")),
);

/** How many of these notes carry each tag, alphabetically. */
export const countTags = (notes: FeedItem[]) => {
  const counts = new Map<string, number>();
  for (const tag of notes.flatMap((item) => item.tags ?? [])) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  return [...counts].map(([tag, count]) => ({ tag, count })).sort((a, b) => a.tag.localeCompare(b.tag));
};
