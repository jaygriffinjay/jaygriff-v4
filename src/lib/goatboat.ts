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
  /** Where an artifact's html file is hosted, so a list can open it without asking for each page. Optional until every goatboat deploy sends it. */
  html?: string | null;
  /** A short video that plays on the card. Optional until every goatboat deploy sends it. */
  preview?: string | null;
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
  /** Jay on why the page exists, in first person; only he writes it. Optional until every goatboat deploy sends it. */
  inMyOwnWords?: string | null;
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
  /** On the home feed only: set when the item is a project's home page, standing for the project itself (dated by
   * when the project was made, with the project's thumbnail in `assets`). */
  projectCard?: { tagline: string | null; stage: string | null; inMyOwnWords?: string | null } | null;
  /** The body's images and videos that are library files, by url. Optional until every goatboat deploy sends it. */
  images?: BodyImages;
};

/**
 * What the site needs to draw an image or video from a page's body: what kind of file it is (a bare link to it is
 * embedded by that), its size, alt text for when the markdown has none, and a video's still frame. `kind` and `poster`
 * are optional until every goatboat deploy sends them.
 */
export type BodyImages = Record<
  string,
  {
    kind?: "image" | "video" | "svg" | "html";
    width: number | null;
    height: number | null;
    alt: string | null;
    poster?: string | null;
  }
>;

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

/**
 * How long the live site reuses an answer from goatboat, shared by every visitor, so an edit can take this long to show.
 * Without it every page view reads the database again, crawlers' included. Local dev always asks.
 */
const CACHE_SECONDS = 300;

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
    res = await fetch(url, {
      headers: { authorization: `Bearer ${token}` },
      // force-cache is needed as well as the lifetime: Next doesn't cache a request with an authorization header otherwise
      ...(!isDev && { cache: "force-cache", next: { revalidate: CACHE_SECONDS } }),
    });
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
  return { items: res?.data ?? [], hasMore: res?.hasMore ?? false };
}

/** The page at a path, `{ redirectTo }` if it moved, or null if nothing lives there. */
export async function getContentByPath(path: string) {
  const res = await get<{ data: ContentPage } | { redirectTo: string }>("/content/by-path", { path });
  if (!res) return null;
  return "redirectTo" in res ? res : res.data;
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
  /** Set on the /notes index's own list (lib/notes.ts), not by goatboat: a subproject, indented under its project */
  sub?: boolean;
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
  /** `unfiled` marks the catch-all project, whose notes have no real project; `index`, the /notes index's list of projects. */
  project: { slug: string; title: string; tagline: string | null; unfiled?: true; index?: true };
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

/**
 * The body format goatboat owns: what a page body may contain, in rehype-sanitize's schema shape with a pattern as
 * `{ pattern }`, and the options a code fence takes. See goatboat's src/lib/format.ts.
 */
export type BodyFormat = {
  fenceOptions: Record<string, string>;
  tagNames: string[];
  attributes: Record<string, (string | [string, ...(string | boolean | { pattern: string })[]])[]>;
  ancestors: Record<string, string[]>;
  required: Record<string, Record<string, string | boolean>>;
  protocols: Record<string, string[]>;
  strip: string[];
  clobber: string[];
};

export async function getBodyFormat() {
  const format = (await get<{ data: BodyFormat }>("/format"))?.data;
  if (!format) throw new Error("goatboat /api/format: no body format (is goatboat older than the site?)");
  return format;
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
