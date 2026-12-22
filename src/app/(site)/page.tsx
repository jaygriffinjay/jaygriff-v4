import { Suspense } from "react";
import type { Metadata } from "next";
import { BIO, HOME_TITLE, HomeHeader } from "@/components/site/home-profile";
import { HomeFeed } from "@/components/site/home-feed";
import { loadFeedBatch } from "@/components/site/home-feed-batch";
import { HomeFeedMore } from "@/components/site/home-feed-more";
import { GamesAside } from "@/components/site/games-aside";
import { NowAside } from "@/components/site/now-aside";
import { PageLayout } from "@/components/site/page-layout";
import { siteUrl } from "@/lib/page-meta";
import { PORTRAIT } from "@/lib/site-images";
import styles from "./page.module.css";

// The homepage has no goatboat row to take a description and picture from, so it sets its own; the card is drawn by /og/home
export const metadata: Metadata = {
  title: HOME_TITLE,
  description: BIO,
  openGraph: {
    title: HOME_TITLE,
    description: BIO,
    url: "/",
    siteName: "Jay Griffin",
    type: "website",
    images: [{ url: "/og/home", width: 1200, height: 630, alt: HOME_TITLE }],
  },
  twitter: { card: "summary_large_image", title: HOME_TITLE, description: BIO, images: ["/og/home"] },
};

// Tells search engines whose site this is and where else I am, so a search for my name finds it
const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", name: "Jay Griffin", url: siteUrl },
    {
      "@type": "Person",
      name: "Jay Griffin",
      url: siteUrl,
      image: PORTRAIT,
      sameAs: ["https://github.com/jaygriffinjay", "https://linkedin.com/in/jaygriffinjay"],
    },
  ],
};

/** Everything published, newest first: the first batch here, the rest added as you scroll. */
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

export default function Home() {
  return (
    <>
      {/* my name over both columns, so on a phone it heads the page above the asides */}
      <HomeHeader />
      <PageLayout
        hideRelated
        hideToc
        aside={
          <div className={styles.asides}>
            <NowAside />
            <GamesAside />
          </div>
        }
        asideOnMobile="top"
        stickyAside={false}
        className={styles.pageLayout}
      >
        <section aria-label="Home feed">
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
          <Suspense fallback={null}>
            <LatestFeed />
          </Suspense>
        </section>
      </PageLayout>
    </>
  );
}
