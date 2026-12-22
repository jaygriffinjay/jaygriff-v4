// goatboat: 634b8ca2-918e-402b-b2a2-92d102f5dead
import { Suspense } from "react";
import { Paragraph, Title } from "@/components/typography";
import { GamesAside } from "@/components/site/games-aside";
import { HomeFeed } from "@/components/site/home-feed";
import { loadFeedBatch } from "@/components/site/home-feed-batch";
import { HomeFeedMore } from "@/components/site/home-feed-more";
import { TAGLINE } from "@/components/site/home-profile";
import { NowAside } from "@/components/site/now-aside";
import { PageLayout } from "@/components/site/page-layout";
import { ParticleImage } from "@/components/site/particle-image";
import { ParticleTitle, SITE_DOTS } from "@/components/site/particle-title";
import { PORTRAIT_DOTS } from "@/lib/portrait-dots";
import styles from "./page.module.css";

// A mock: the home page (src/app/(site)/page.tsx) with the dots of the main sections' titles. My name in dots over the
// feed, as its heading, and my portrait in dots in the profile beside it (/notes/portrait-dots compares ways to draw
// it). The rest is the real home page: the same feed, Working on now and the games.

/** The real home feed, as the home page loads it */
async function LatestFeed() {
  const { items, bars, next } = await loadFeedBatch(0);
  if (!items.length) return null;
  return (
    <>
      <HomeFeed items={items} bars={bars} />
      <HomeFeedMore start={next} />
    </>
  );
}

/** The mock home page */
export default function MockHomePage() {
  return (
    <PageLayout
      siteFrame
      hideRelated
      hideToc
      aside={
        <div className={styles.asides}>
          <section className={styles.profile} aria-label="About Jay Griffin">
            <div className={styles.portrait}>
              <ParticleImage dots={PORTRAIT_DOTS}width={176} style={{ round: true, gap: 3 }} label="Jay Griffin, in dots" />
            </div>
            <Paragraph className={styles.tagline}>{TAGLINE}</Paragraph>
          </section>
          <NowAside />
          <GamesAside />
        </div>
      }
      asideOnMobile="top"
      stickyAside={false}
      className={styles.pageLayout}
    >
      <section aria-label="Home feed">
        <Title className={styles.name}>
          <span className={styles.srOnly}>Jay Griffin</span>
          <ParticleTitle text="Jay Griffin" grid={SITE_DOTS} />
        </Title>
        <Suspense fallback={null}>
          <LatestFeed />
        </Suspense>
      </section>
    </PageLayout>
  );
}
