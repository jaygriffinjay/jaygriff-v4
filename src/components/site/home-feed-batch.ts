import { getHomeFeed, listNotes, type ContentItem } from "@/lib/goatboat";
import { getProjectNotesNav } from "@/lib/notes";
import { relatedNotes } from "@/lib/related";
import { dayOf, type Bars } from "./home-feed";

// At least this many entries a batch; the batch then runs on to the end of that day, so no day is split across two
const BATCH_SIZE = 12;
// How many rows to ask goatboat for at a time while filling a batch; a busy day may take a second ask
const FETCH_SIZE = 40;

export type FeedBatch = { items: ContentItem[]; bars: Bars; next: number | null };

/**
 * The homepage feed from `offset`: at least BATCH_SIZE entries, finishing the last one's day, with what the bars need.
 * `next` is where the following batch starts, or null at the end. Empty if goatboat fails.
 */
export async function loadFeedBatch(offset: number): Promise<FeedBatch> {
  const items: ContentItem[] = [];
  let cursor = offset;
  let next: number | null = null;
  try {
    fill: for (;;) {
      const { items: rows, hasMore } = await getHomeFeed(FETCH_SIZE, "latest", "all", cursor);
      for (const [i, row] of rows.entries()) {
        if (items.length >= BATCH_SIZE && dayOf(row) !== dayOf(items.at(-1)!)) {
          next = cursor + i;
          break fill;
        }
        items.push(row);
      }
      if (!hasMore) break;
      cursor += rows.length;
    }
  } catch (error) {
    console.error(error);
  }

  // For the bars' panels: each project's notes, and the notes sharing a tag with each entry
  const notes = items.length ? await listNotes().catch(() => []) : [];
  const slugs = [...new Set(items.flatMap((item) => (item.project ? [item.project.slug] : [])))];
  const bars: Bars = {
    navs: Object.fromEntries(await Promise.all(slugs.map(async (slug) => [slug, await getProjectNotesNav(slug)]))),
    related: Object.fromEntries(items.map((item) => [item.path, relatedNotes(item, notes)])),
  };
  return { items, bars, next };
}
