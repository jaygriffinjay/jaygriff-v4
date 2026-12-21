import { htmlFile, leadPicture, noAssets, type Asset, type ContentItem } from "@/lib/goatboat";

// Building blocks for test pages that mock the site's content: an entry, a library file, a day. Only test pages
// under /notes use these; nothing here is ever shown as real.

/** Noon in Central time on a day in December 2026; 0 and below count back into November. */
export const day = (date: number) =>
  date > 0 ? `2026-12-${String(date).padStart(2, "0")}T18:00:00Z` : `2026-11-${30 + date}T18:00:00Z`;

/** A mocked entry with everything a real one has, empty, and what's given. */
export function mock(item: Partial<ContentItem> & Pick<ContentItem, "id" | "type" | "title">): ContentItem {
  return {
    parentId: null,
    slug: item.id,
    path: `/mock/${item.id}`,
    status: "published",
    description: null,
    intro: null,
    inMyOwnWords: null,
    body: null,
    toc: null,
    authors: null,
    authorship: null,
    authorshipNote: null,
    tags: null,
    projectId: null,
    publishedAt: null,
    revisedAt: null,
    sortOrder: 0,
    source: "db",
    file: null,
    missingSince: null,
    createdAt: "2026-12-01T18:00:00Z",
    updatedAt: "2026-12-01T18:00:00Z",
    link: null,
    project: null,
    section: null,
    assets: noAssets,
    ...item,
  };
}

/** A picture (or, with `kind`, a video) as a library file, for a mocked image post or a link's picture. */
export function file(id: number, url: string, width: number, height: number, more: Partial<Asset> = {}): Asset {
  return {
    id,
    url,
    kind: "image",
    role: "gallery",
    alt: "",
    caption: null,
    width,
    height,
    duration: null,
    focusX: null,
    focusY: null,
    posterUrl: null,
    sortOrder: id,
    ...more,
  };
}

/** An entry as a NoteCards card: its picture, title, line and day; an artifact's file, so its card opens it. */
export function cardOf(item: ContentItem) {
  const picture = leadPicture(item.assets);
  return {
    path: item.path,
    title: item.title,
    description: item.projectCard?.tagline ?? item.description,
    publishedAt: item.publishedAt,
    cover: picture
      ? { contentId: item.id, url: picture.url, alt: null, width: picture.width, height: picture.height }
      : null,
    html: htmlFile(item.assets)?.url ?? null,
  };
}

/** A real entry as it would be posted on a given day, with my words (or none) and anything else changed. */
export function asPosted(
  item: ContentItem | undefined,
  date: number,
  words: string | null,
  more: Partial<ContentItem> = {},
): ContentItem | null {
  if (!item) return null;
  return {
    ...item,
    publishedAt: day(date),
    inMyOwnWords: words,
    ...(item.projectCard && { projectCard: { ...item.projectCard, inMyOwnWords: words } }),
    ...more,
  };
}
