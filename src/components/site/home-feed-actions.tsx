"use server";

import { HomeFeed } from "./home-feed";
import { loadFeedBatch } from "./home-feed-batch";

/** The homepage feed's next batch, rendered on the server, for the page to add after what it has. */
export async function moreHomeFeed(offset: number) {
  if (!Number.isInteger(offset) || offset < 0) return { node: null, next: null };
  const { items, bars, next } = await loadFeedBatch(offset);
  return { node: items.length ? <HomeFeed items={items} bars={bars} /> : null, next };
}
