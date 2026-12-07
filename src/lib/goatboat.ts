// Client for goatboat's read API. Response types are hand-written to match its JSON.

export const contentTypes = ["page", "post", "link", "image", "artifact"] as const;

export type ContentType = (typeof contentTypes)[number];
export type Status = "draft" | "published" | "private";

export type TocEntry = { depth: number; text: string; id: string };

/** One file as shown in one place: the file's facts, with this place's alt and caption. */
export type Asset = {
  id: number;
  url: string;
  kind: "image" | "video" | "svg" | "html";
  role: "thumbnail" | "preview" | "hero" | "logo" | "gallery";
  alt: string | null;
  caption: string | null;
  width: number | null;
  height: number | null;
  /** A video's length in seconds */
  duration: number | null;
  /** Where the subject sits, 0 to 1 across and down; null for the slot's own default */
  focusX: number | null;
  focusY: number | null;
  /** A video's still frame */
  posterUrl: string | null;
  sortOrder: number;
};

/** A page's files by role. goatboat works out the fallbacks, so readers take what's here. */
export type Assets = {
  /** The card picture: the thumbnail, else the first hero or gallery picture, else a video's still */
  thumbnail: Asset | null;
  /** A short video that plays on the card */
  preview: Asset | null;
  /** One, or a carousel in order. An artifact's html file comes first */
  hero: Asset[];
  /** An svg, and a raster logo for where an svg can't go */
  logo: { svg: Asset | null; png: Asset | null };
  gallery: Asset[];
};

/** A page with no files. */
export const noAssets: Assets = { thumbnail: null, preview: null, hero: [], logo: { svg: null, png: null }, gallery: [] };

/** An artifact's html file, which is its first hero. */
export const htmlFile = (assets: Assets) => (assets.hero[0]?.kind === "html" ? assets.hero[0] : null);

/** The picture a page leads with: a hero that's a picture, else its card picture. */
export const leadPicture = (assets: Assets) =>
  assets.hero.find((a) => a.kind === "image" || a.kind === "svg") ?? assets.thumbnail;

// Until goatboat sends files by role it sends a flat list; this sorts one the way goatboat will, so the site works
// with either. Remove once goatboat's role-sorted shape is deployed.
type Sent = Omit<Asset, "caption" | "duration" | "focusX" | "focusY" | "posterUrl"> & Partial<Asset>;
function withRoles<T extends { assets: Assets }>(item: Omit<T, "assets"> & { assets: Assets | Sent[] }): T {
  if (!Array.isArray(item.assets)) return item as T;
  const files: Asset[] = [...item.assets]
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)
    .map((a) => ({
      ...a,
      kind: a.kind !== "html" && /\.svg$/i.test(new URL(a.url).pathname) ? "svg" : a.kind,
      caption: a.caption ?? null,
      duration: a.duration ?? null,
      focusX: a.focusX ?? null,
      focusY: a.focusY ?? null,
      posterUrl: a.posterUrl ?? null,
    }));
  const of = (role: Asset["role"]) => files.filter((a) => a.role === role);
  const isPicture = (a: Asset) => a.kind === "image" || a.kind === "svg";
  const hero = [...of("hero").filter((a) => a.kind === "html"), ...of("hero").filter((a) => a.kind !== "html")];
  const logos = of("logo");
  const assets: Assets = {
    thumbnail: of("thumbnail")[0] ?? hero.find(isPicture) ?? of("gallery").find(isPicture) ?? null,
    preview: of("preview")[0] ?? null,
    hero,
    logo: { svg: logos.find((a) => a.kind === "svg") ?? null, png: logos.find((a) => a.kind !== "svg") ?? null },
    gallery: of("gallery"),
  };
  return { ...item, assets } as T;
}

export type FeedItem = {
  id: string;
  slug: string;
  path: string;
  type: ContentType;
  title: string;
  description: string | null;
  publishedAt: string | null;
  tags: string[] | null;
  targetUrl: string | null;
  viaName: string | null;
  cover: { contentId: string; url: string; alt: string | null; width: number | null; height: number | null } | null;
};

export type Tag = { tag: string; count: number };

export type TreeNode = {
  id: string;
  parentId: string | null;
  path: string;
  type: ContentType;
  status: Status;
  /** The status of the page's project, null when it has none. Optional until every goatboat deploy sends it. */
  projectStatus?: Status | null;
  title: string;
};

export type ProjectStage = "active" | "complete" | "benched" | "shelved";

export type Project = {
  id: string;
  /** A subproject's parent, by id and slug. Optional until every goatboat deploy sends them. */
  parentId?: string | null;
  parent?: string | null;
  slug: string;
  title: string;
  tagline: string | null;
  description: string | null;
  status: Status;
  /** Empty when not stated yet */
  stage?: ProjectStage | null;
  icon: string | null;
  appHref: string | null;
  repos?: string[] | null;
  demoUrl: string | null;
  tags: string[] | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  thumbnail: { id: number; projectId: string | null; url: string; alt: string | null; width: number | null; height: number | null } | null;
};

export type ContentItem = {
  id: string;
  parentId: string | null;
  slug: string;
  path: string;
  type: ContentType;
  status: Status;
  title: string;
  description: string | null;
  intro: string | null;
  body: string | null;
  toc: TocEntry[] | null;
  authors: string[] | null;
  /** Empty when not stated */
  authorship: "human" | "ai-assisted" | "ai-generated" | null;
  authorshipNote: string | null;
  tags: string[] | null;
  projectId: string | null;
  publishedAt: string | null;
  revisedAt: string | null;
  sortOrder: number;
  source: "db" | "approute";
  file: string | null;
  missingSince: string | null;
  createdAt: string;
  updatedAt: string;
  link: { contentId: string; targetUrl: string; targetTitle: string | null; viaUrl: string | null; viaName: string | null } | null;
  /** `unfiled` marks goatboat's catch-all for notes with no project: a formality, never shown as a project. */
  project: { slug: string; title: string; status?: Status; unfiled?: true } | null;
  section: { slug: string; title: string } | null;
  assets: Assets;
};

export type PageLink = Pick<ContentItem, "path" | "type" | "title" | "description" | "publishedAt">;

export type ContentPage = {
  item: ContentItem;
  breadcrumbs: { id: string; title: string; path: string }[];
  children: (Pick<ContentItem, "id" | "path" | "type" | "status" | "title" | "description"> & { projectStatus?: Status | null })[];
  // Optional until every goatboat deploy sends them
  prev?: PageLink | null;
  next?: PageLink | null;
  /** `html` is where a related artifact's file is hosted. Both optional until every goatboat deploy sends them. */
  related?: (PageLink & { cover?: FeedItem["cover"]; html?: string | null })[];
};

/** goatboat's `npm run dev` port. Override with GOATBOAT_URL (e.g. in .env.local). */
const DEV_GOATBOAT_URL = "http://localhost:3100";

async function get<T>(path: string, params?: Record<string, string | number | boolean | undefined>) {
  const isDev = process.env.NODE_ENV === "development";
  // Production and previews must set it explicitly, so a missing var never points them at localhost
  const base = process.env.GOATBOAT_URL || (isDev ? DEV_GOATBOAT_URL : undefined);
  if (!base) throw new Error("GOATBOAT_URL is not set");
  const token = process.env.GOATBOAT_READ_TOKEN;
  if (!token) throw new Error("GOATBOAT_READ_TOKEN is not set");

  const url = new URL(`/api${path}`, base);
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }

  let res: Response;
  try {
    res = await fetch(url, { headers: { authorization: `Bearer ${token}` } });
  } catch (err) {
    const hint = isDev
      ? process.env.GOATBOAT_URL
        ? " (from GOATBOAT_URL). Is goatboat running there?"
        : ` (dev default). Start goatboat with \`npm run dev\`, or set GOATBOAT_URL in .env.local.`
      : "";
    throw new Error(`Can't reach goatboat at ${url.origin}${hint}`, { cause: err });
  }
  if (res.status === 404) return null;

  const text = await res.text();
  let json: { error?: { message?: string } } | undefined;
  try {
    json = JSON.parse(text);
  } catch {
    // Error pages from the host come back as HTML or plain text, not our JSON
  }
  if (!res.ok || !json) {
    throw new Error(`goatboat ${url.pathname}: ${json?.error?.message ?? `${res.status} ${res.statusText}`}`);
  }
  return json as T;
}

type FeedQuery = {
  type?: ContentType | "all";
  tag?: string;
  hideStructure?: boolean;
  projectOnly?: boolean;
  sort?: "latest" | "oldest";
  limit?: number;
  offset?: number;
};

/** Published content, newest first. Without a type, pages are left out; "all" includes them. */
export async function listContent(query: FeedQuery = {}) {
  return (await get<{ data: FeedItem[] }>("/content", query))?.data ?? [];
}

/** One page of the feed with how many rows match in all, for paging. */
export async function listFeed(query: FeedQuery = {}) {
  const res = await get<{ data: FeedItem[]; total: number }>("/content", query);
  return { items: res?.data ?? [], total: res?.total ?? 0 };
}

/** One homepage batch with full item data and a lookahead flag: the cool set, or everything. */
export async function getHomeFeed(
  limit: number,
  sort: "latest" | "oldest" = "latest",
  scope: "cool" | "all" = "cool",
  offset = 0,
) {
  const res = await get<{ data: ContentItem[]; hasMore: boolean }>("/content/home-feed", { limit, sort, scope, offset });
  return { items: (res?.data ?? []).map((item) => withRoles<ContentItem>(item)), hasMore: res?.hasMore ?? false };
}

/** The page at a path, `{ redirectTo }` if it moved, or null if nothing lives there. */
export async function getContentByPath(path: string) {
  const res = await get<{ data: ContentPage } | { redirectTo: string }>("/content/by-path", { path });
  if (!res) return null;
  return "redirectTo" in res ? res : { ...res.data, item: withRoles<ContentItem>(res.data.item) };
}

export type NotesPage = {
  path: string;
  title: string;
  description: string | null;
  publishedAt?: string | null;
  updatedAt?: string;
  source?: "db" | "approute";
  /** Which project of the family the note is filed in: the top project's own slug for one of its own notes */
  part?: string;
};
export type NotesSection = { slug: string; title: string; pages: NotesPage[] };
export type NotesPart = {
  slug: string;
  title: string;
  tagline: string | null;
  stage?: ProjectStage | null;
  repos?: string[] | null;
};
export type NotesNav = {
  /** `unfiled` marks the catch-all project, whose notes have no real project. */
  project: { slug: string; title: string; tagline: string | null; unfiled?: true };
  /** Its published subprojects, whose notes are merged into the sections. Optional until every goatboat deploy sends it. */
  parts?: NotesPart[];
  /** The subproject asked for, when the nav came from a subproject's slug */
  focus?: string | null;
  sections: NotesSection[];
};

/** A project's notes, with its subprojects' merged in: its sections in order, each with its published pages in order. */
export async function getNotesNav(project: string) {
  return (await get<{ data: NotesNav }>(`/notes/${encodeURIComponent(project)}`))?.data ?? null;
}

export type NoteListItem = {
  path: string;
  title: string;
  description: string | null;
  tags: string[] | null;
  publishedAt: string | null;
  updatedAt: string;
  source: "db" | "approute";
  project: { slug: string; title: string } | null;
  section: { slug: string; title: string } | null;
};

/** Every published note, newest first, whether or not it has a project or section. */
export async function listNotes() {
  return (await get<{ data: NoteListItem[] }>("/notes"))?.data ?? [];
}

export async function listTags() {
  return (await get<{ data: Tag[] }>("/tags"))?.data ?? [];
}

export async function listTree() {
  return (await get<{ data: TreeNode[] }>("/tree"))?.data ?? [];
}

export async function listProjects() {
  return (await get<{ data: Project[] }>("/projects"))?.data ?? [];
}
