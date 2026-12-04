import { Suspense } from "react";
import { Muted } from "@/components/typography";
import { HomeProfile } from "@/components/site/home-profile";
import { HomeFeed } from "@/components/site/home-feed";
import { InfiniteFeed } from "@/components/site/infinite-feed";
import { GamesAside } from "@/components/site/games-aside";
import { NowAside } from "@/components/site/now-aside";
import { PageLayout } from "@/components/site/page-layout";
import { getHomeFeed, listNotes } from "@/lib/goatboat";
import { getProjectNotesNav } from "@/lib/notes";
import { relatedNotes } from "@/lib/related";
import { cookies } from "next/headers";
import styles from "./page.module.css";

const BATCH_SIZE = 25;
const MAX_FEED_COUNT = 500;

/** Everything published, newest first, loading more as you scroll. */
async function LatestFeed() {
  const cookieStore = await cookies();
  const savedCount = Number(cookieStore.get("load-more-feed-new")?.value);
  const loadedCount =
    Number.isInteger(savedCount) && savedCount >= BATCH_SIZE
      ? Math.min(savedCount, MAX_FEED_COUNT)
      : BATCH_SIZE;

  const feed = await getHomeFeed(loadedCount, "latest", "all").catch((error) => {
    console.error(error);
    return { items: [], hasMore: false };
  });
  if (!feed.items.length) return null;

  // For the bars' panels: each project's notes, and the notes sharing a tag with each entry
  const notes = await listNotes().catch(() => []);
  const slugs = [...new Set(feed.items.flatMap((item) => (item.project ? [item.project.slug] : [])))];
  const bars = {
    navs: Object.fromEntries(await Promise.all(slugs.map(async (slug) => [slug, await getProjectNotesNav(slug)]))),
    related: Object.fromEntries(feed.items.map((item) => [item.path, relatedNotes(item, notes)])),
  };

  return (
    <InfiniteFeed
      feedKey="new"
      loadedCount={loadedCount}
      maxCount={feed.hasMore ? Math.min(loadedCount + BATCH_SIZE, MAX_FEED_COUNT) : loadedCount}
      batchSize={BATCH_SIZE}
      autoLoad
    >
      <HomeFeed items={feed.items} bars={bars} className={styles.feed} />
      {!feed.hasMore && <Muted className={styles.feedEnd}>You've reached the end of everything.</Muted>}
    </InfiniteFeed>
  );
}

export default function Home() {
  return (
    <PageLayout
      hideRelated
      hideToc
      aside={
        <div className={styles.asides}>
          <HomeProfile />
          <NowAside />
          <GamesAside />
        </div>
      }
      asideOnMobile="top"
      stickyAside={false}
      className={styles.pageLayout}
    >
      <section aria-label="Home feed">
        <Suspense fallback={null}>
          <LatestFeed />
        </Suspense>
      </section>
    </PageLayout>
  );
}
