import { Suspense } from "react";
import { HomeProfile } from "@/components/site/home-profile";
import { HomeFeed } from "@/components/site/home-feed";
import { loadFeedBatch } from "@/components/site/home-feed-batch";
import { HomeFeedMore } from "@/components/site/home-feed-more";
import { GamesAside } from "@/components/site/games-aside";
import { NowAside } from "@/components/site/now-aside";
import { PageLayout } from "@/components/site/page-layout";
import styles from "./page.module.css";

/** Everything published, newest first: the first batch here, the rest added as you scroll. */
async function LatestFeed() {
  const { items, bars, next } = await loadFeedBatch(0);
  if (!items.length) return null;

  return (
    <>
      <HomeFeed items={items} bars={bars} className={styles.feed} />
      <HomeFeedMore start={next} />
    </>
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
