import { formatDate } from "@/lib/dates";
import {
  htmlFile,
  listContent,
  listNotes,
  listProjects,
  type ContentItem,
  type FeedItem,
  type Project,
} from "@/lib/goatboat";
import { glassColors } from "@/lib/image-colors";
import { visibleProjects } from "@/lib/page-meta";

// Which artifacts count as games, as on /games
const GAMES_TAG = "browser-games";
// How many cards a carousel has
const CARDS = 8;

/** Sampled from a card's picture: a dark gradient for the card and a light accent for its name */
export type MenuColors = { top: string; bottom: string; accent: string };

/** A game or a gem, as a card in the menu that opens it */
export type MenuCard = {
  path: string;
  title: string;
  description: string | null;
  picture: string | null;
  /** The artifact's file; without one the card links to its page */
  html: string | null;
  colors: MenuColors | null;
};

/** A project, as a card on its side */
export type MenuProject = {
  path: string;
  title: string;
  tagline: string | null;
  picture: string | null;
  colors: MenuColors | null;
};

/** What the phone menu's sections show (menu-contents.tsx) */
export type MenuData = {
  games: MenuCard[];
  gems: MenuCard[];
  posts: { path: string; title: string; date: string | null }[];
  projects: MenuProject[];
  noteProjects: { path: string; title: string; count: number }[];
};

async function menuColors(picture: string): Promise<MenuColors | null> {
  const colors = await glassColors(picture);
  return colors && { top: colors.top, bottom: colors.bottom, accent: colors.accent };
}

const isGame = (item: { tags: string[] | null }) => Boolean(item.tags?.includes(GAMES_TAG));

/** A game's or gem's card in the menu, and which it is; its page gives the menu its own, as projects' do */
export async function menuArtifact(item: ContentItem): Promise<{ card: MenuCard; section: "Games" | "Gems" }> {
  const { path, title, description, assets } = item;
  const picture = assets.thumbnail?.url ?? null;
  const colors = picture ? await menuColors(picture) : null;
  return {
    card: { path, title, description, picture, html: htmlFile(assets)?.url ?? null, colors },
    section: isGame(item) ? "Games" : "Gems",
  };
}

/** A project's card in the menu; its page gives the menu its own, as it may not be one of those the menu lists */
export async function menuProject({ slug, title, tagline, thumbnail }: Project): Promise<MenuProject> {
  return {
    path: `/projects/${slug}`,
    title,
    tagline,
    picture: thumbnail?.url ?? null,
    colors: thumbnail ? await menuColors(thumbnail.url) : null,
  };
}

async function toCards(items: FeedItem[]): Promise<MenuCard[]> {
  const cards = items.slice(0, CARDS).map(async ({ path, title, description, cover, html }) => {
    if (!cover) return [];
    const colors = await menuColors(cover.url);
    return [{ path, title, description, picture: cover.url, html: html ?? null, colors }];
  });
  return (await Promise.all(cards)).flat();
}

/** The newest games, gems and posts, the active projects, and the projects with the most notes. Throws if goatboat
 * fails, so an empty menu is never cached. */
export async function menuData(): Promise<MenuData> {
  const [artifacts, posts, projects, notes] = await Promise.all([
    listContent({ type: "artifact" }),
    listContent({ type: "post", limit: 3 }),
    listProjects(),
    listNotes(),
  ]);
  const pictured = artifacts.filter((item) => item.cover);

  const counts = new Map<string, { path: string; title: string; count: number }>();
  for (const { project } of notes) {
    if (!project || project.slug === "unfiled") continue;
    const entry = counts.get(project.slug) ?? { path: `/notes/${project.slug}`, title: project.title, count: 0 };
    counts.set(project.slug, { ...entry, count: entry.count + 1 });
  }

  const active = visibleProjects(projects)
    .filter((project) => !project.parentId && project.stage === "active")
    .slice(0, 4)
    .map(menuProject);

  const [games, gems, projectCards] = await Promise.all([
    toCards(pictured.filter(isGame)),
    toCards(pictured.filter((item) => !isGame(item))),
    Promise.all(active),
  ]);
  return {
    games,
    gems,
    posts: posts.map(({ path, title, publishedAt }) => ({
      path,
      title,
      date: publishedAt ? formatDate(publishedAt) : null,
    })),
    projects: projectCards,
    // all of them, since the one you're in shows its count wherever it comes
    noteProjects: [...counts.values()].sort((a, b) => b.count - a.count),
  };
}
