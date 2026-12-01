import { listNotes } from "@/lib/goatboat";
import { relatedNotes } from "@/lib/related";
import { BylineChips, type BylineItem } from "./byline-chips";

/**
 * An article's byline under its title and description: author and date chips with popovers, and Related, a panel of
 * every note sharing one of its tags. The notes list is the same request the sidebar and index make, so it's shared.
 * If goatboat fails, the byline still shows, just without Related.
 */
export async function PageByline({ item }: { item: BylineItem }) {
  const notes = item.tags?.length ? await listNotes().catch(() => []) : [];
  return <BylineChips item={item} related={relatedNotes(item, notes)} />;
}
