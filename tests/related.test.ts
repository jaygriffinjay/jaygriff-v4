import { describe, expect, it } from "vitest";
import type { NoteListItem } from "@/lib/goatboat";
import { relatedNotes } from "@/lib/related";

const note = (path: string, tags: string[], publishedAt: string): NoteListItem => ({
  path,
  title: path,
  description: null,
  tags,
  publishedAt,
  updatedAt: publishedAt,
  source: "db",
  project: null,
  section: null,
});

const notes = [
  note("/notes/page", ["css", "layout"], "2026-11-01T12:00:00.000Z"),
  note("/notes/one-old", ["css"], "2026-10-01T12:00:00.000Z"),
  note("/notes/one-new", ["layout"], "2026-11-10T12:00:00.000Z"),
  note("/notes/both", ["layout", "css", "other"], "2026-09-01T12:00:00.000Z"),
  note("/notes/none", ["other"], "2026-11-20T12:00:00.000Z"),
];
const page = { path: "/notes/page", tags: ["css", "layout"] };

describe("related notes", () => {
  // Checks: notes sharing tags with the page, and one sharing none.
  // Expected: the two-tag match first, then one-tag matches newest first; no unrelated note, and not the page itself.
  it("puts the most shared tags first, then the newest", () => {
    expect(relatedNotes(page, notes).map((n) => n.path)).toEqual(["/notes/both", "/notes/one-new", "/notes/one-old"]);
  });

  // Checks: a related note that also has a tag the page doesn't.
  // Expected: only the shared ones are listed against it.
  it("lists only the tags it shares", () => {
    expect(relatedNotes(page, notes)[0].shared).toEqual(["layout", "css"]);
  });

  // Checks: a page with no tags.
  // Expected: nothing is related.
  it("finds nothing for a page with no tags", () => {
    expect(relatedNotes({ path: "/notes/page", tags: null }, notes)).toEqual([]);
  });
});
