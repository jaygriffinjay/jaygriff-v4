import { afterEach, describe, expect, it, vi } from "vitest";

const project = { slug: "goatboat", title: "goatboat", tagline: "The content database behind my site", description: null };

// The metadata for `path`, whose goatboat row has `description`; with no row, a path with no page of its own
async function metadataFor(path: string, row: { title: string; description: string | null } | null) {
  vi.resetModules();
  vi.doMock("next/headers", () => ({ headers: async () => new Map([["x-pathname", path]]) }));
  vi.doMock("@/lib/goatboat", async (load) => {
    const actual = await load<typeof import("@/lib/goatboat")>();
    return {
      ...actual,
      getContentByPath: vi.fn(async () =>
        row
          ? { item: { ...row, path, type: "page", status: "published", assets: actual.noAssets, project: null } }
          : null,
      ),
      listProjects: vi.fn(async () => [project]),
    };
  });
  return (await import("@/lib/page-meta")).currentPageMetadata();
}

afterEach(() => {
  vi.doUnmock("next/headers");
  vi.doUnmock("@/lib/goatboat");
});

describe("project page metadata", () => {
  // Checks: a project's home page whose row has no description.
  // Expected: the project's tagline, and the row's own title.
  it("takes the project's tagline on its home page", async () => {
    const meta = await metadataFor("/projects/goatboat", { title: "goatboat", description: null });
    expect([meta.title, meta.description]).toEqual(["goatboat · Jay Griffin", project.tagline]);
  });

  // Checks: a project's notes home, /notes/<slug>, which has no row of its own.
  // Expected: titled after the project, with its tagline.
  it("names the notes home after its project", async () => {
    const meta = await metadataFor("/notes/goatboat", null);
    expect([meta.title, meta.description]).toEqual(["goatboat notes · Jay Griffin", project.tagline]);
  });

  // Checks: a project page whose row has a description of its own.
  // Expected: the row's description and title win.
  it("keeps a row's own description", async () => {
    const meta = await metadataFor("/projects/goatboat", { title: "Home", description: "My own words" });
    expect([meta.title, meta.description]).toEqual(["Home · Jay Griffin", "My own words"]);
  });

  // Checks: a page outside /projects with no description.
  // Expected: no description is made up for it.
  it("leaves other pages alone", async () => {
    const meta = await metadataFor("/about", { title: "Hi, I'm Jay", description: null });
    expect(meta.description).toBeUndefined();
  });
});
