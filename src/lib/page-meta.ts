import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getContentByPath, listProjects, type ContentItem, type Project, type Status } from "@/lib/goatboat";

type Visibility = {
  status: Status;
  /** On a page: its project. */
  project?: { status?: Status } | null;
  /** On a tree node or a child: its project's status. */
  projectStatus?: Status | null;
};

// Drafts and private pages only show in local dev; in production they don't exist. A page of a project that isn't published doesn't either, whatever its own status says
export const isVisible = (item: Visibility) =>
  process.env.NODE_ENV === "development" ||
  (item.status === "published" && (item.project?.status ?? item.projectStatus ?? "published") === "published");

/** The projects that can be shown: visible themselves, and a subproject only while its parent is. */
export const visibleProjects = (all: Project[]) => {
  const shown = all.filter(isVisible);
  const ids = new Set(shown.map((p) => p.id));
  return shown.filter((p) => !p.parentId || ids.has(p.parentId));
};

/** The URL path being rendered, set by src/proxy.ts. */
export async function currentPath() {
  return (await headers()).get("x-pathname") ?? "/";
}

/** The slug a /notes/<one segment> path would be a project's notes home for, or undefined for any other path. Whether it is one, goatboat says. */
export const projectNotesSlug = (path: string) => path.match(/^\/notes\/([^/]+)$/)?.[1];

/** The /notes index, every note under it, and each project's notes home get the documentation layout. */
export const isDocsPath = (path: string) => path === "/notes" || path.startsWith("/notes/");

/**
 * The goatboat row for the current path, in any status, or null.
 * If goatboat fails, returns null so code pages still render with fallbacks. Cached so one render logs once.
 */
const getCurrentRow = cache(async () => {
  // Outside the try: during the build, headers() throws to mark the page dynamic, and that must reach Next
  const path = await currentPath();
  try {
    const result = await getContentByPath(path);
    return !result || "redirectTo" in result ? null : result;
  } catch (err) {
    console.error(err);
    return null;
  }
});

/** The goatboat row for the current path if it's visible, or null. */
export const getCurrentPage = cache(async () => {
  const page = await getCurrentRow();
  return page && isVisible(page.item) ? page : null;
});

/** 404s when the current path's row isn't visible, so code pages obey their status too. Paths with no row render. */
export async function requireVisible() {
  const page = await getCurrentRow();
  if (page && !isVisible(page.item)) notFound();
}

export const titleFromPath = (path: string) => {
  const slug = path.slice(path.lastIndexOf("/") + 1);
  return slug.charAt(0).toUpperCase() + slug.slice(1).replaceAll("-", " ");
};

const SITE_NAME = "Jay Griffin";

// Production is always the real domain; a preview or local server links to itself
export const siteUrl =
  process.env.VERCEL_ENV === "production"
    ? "https://jaygriff.com"
    : process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000";

/** Full SEO metadata for the current page, from its goatboat row. */
export async function currentPageMetadata(): Promise<Metadata> {
  const path = await currentPath();
  const page = await getCurrentPage();
  const base = { metadataBase: new URL(siteUrl), alternates: { canonical: path } };

  if (!page) {
    // A project's notes home has no row: it takes the project's name and tagline
    const slug = projectNotesSlug(path);
    const project = slug ? (await listProjects().catch(() => [])).find((p) => p.slug === slug) : undefined;
    const title = path === "/" ? SITE_NAME : `${project ? `${project.title} notes` : titleFromPath(path)} · ${SITE_NAME}`;
    const description = project?.tagline ?? project?.description ?? undefined;
    return { ...base, title, description, openGraph: { title, description, url: path, siteName: SITE_NAME, type: "website" } };
  }

  const { item } = page;
  // A project's home is a structural row with no metadata of its own: it takes the project's, so it shares well and a
  // new project needs nothing filled in
  const projectPage = path.match(/^\/projects\/([^/]+)$/);
  const project =
    projectPage && !item.description
      ? (await listProjects().catch(() => [])).find((p) => p.slug === projectPage[1])
      : undefined;
  const title = `${item.title} · ${SITE_NAME}`;
  const description = item.description ?? project?.tagline ?? project?.description ?? undefined;
  // An artifact's hero is its html file, so its sharing image is the thumbnail
  const image =
    item.type === "artifact"
      ? item.assets.find((a) => a.role === "thumbnail")
      : (item.assets.find((a) => a.role === "hero") ?? item.assets.find((a) => a.role === "thumbnail"));
  const images = image
    ? [{ url: image.url, alt: image.alt ?? item.title, width: image.width ?? undefined, height: image.height ?? undefined }]
    : undefined;
  const shared = { title, description, url: path, siteName: SITE_NAME, images };

  return {
    ...base,
    title,
    description,
    robots: item.status === "published" ? undefined : { index: false, follow: false },
    openGraph:
      item.type === "post"
        ? {
            ...shared,
            type: "article",
            publishedTime: item.publishedAt ?? undefined,
            modifiedTime: item.revisedAt ?? item.updatedAt,
            authors: item.authors ?? undefined,
            tags: item.tags ?? undefined,
          }
        : { ...shared, type: "website" },
    twitter: { card: images ? "summary_large_image" : "summary", title, description, images: images?.map((i) => i.url) },
  };
}
