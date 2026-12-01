import type { NoteListItem } from "@/lib/goatboat";

export type RelatedNote = {
  title: string;
  path: string;
  description: string | null;
  publishedAt: string | null;
  /** The page's tags this note carries too. */
  shared: string[];
};

/** Every other note sharing a tag with the page: most shared tags first, then newest, each with the tags it shares. */
export function relatedNotes(page: { path: string; tags: string[] | null }, notes: NoteListItem[]): RelatedNote[] {
  const tags = page.tags ?? [];
  if (!tags.length) return [];
  return notes
    .filter((n) => n.path !== page.path)
    .map((n) => ({
      title: n.title,
      path: n.path,
      description: n.description,
      publishedAt: n.publishedAt,
      shared: (n.tags ?? []).filter((t) => tags.includes(t)),
    }))
    .filter((n) => n.shared.length > 0)
    .sort((a, b) => b.shared.length - a.shared.length || (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
}
