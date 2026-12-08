import { Suspense } from "react";
import type { Metadata } from "next";
import { BIO, HomeProfile } from "@/components/site/home-profile";
import { HomeFeed } from "@/components/site/home-feed";
import { loadFeedBatch } from "@/components/site/home-feed-batch";
import { HomeFeedMore } from "@/components/site/home-feed-more";
import { GamesAside } from "@/components/site/games-aside";
import { NowAside } from "@/components/site/now-aside";
import { PageLayout } from "@/components/site/page-layout";
import { siteUrl } from "@/lib/page-meta";
import { PORTRAIT } from "@/lib/site-images";
import styles from "./page.module.css";

const TITLE = "Jay Griffin's Website";

// The homepage has no goatboat row to take a description and picture from, so it sets its own; the card is drawn by /og/home
export const metadata: Metadata = {
  title: TITLE,
  description: BIO,
  openGraph: {
    title: TITLE,
    description: BIO,
    url: "/",
    siteName: "Jay Griffin",
    type: "website",
    images: [{ url: "/og/home", width: 1200, height: 630, alt: TITLE }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: BIO, images: ["/og/home"] },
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
      {/* data-backdrop: the gradient backdrop behind the page, with the page as a sheet on it (site-chrome.module.css) */}
      <section aria-label="Home feed" data-backdrop>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
        <Suspense fallback={null}>
          <LatestFeed />
        </Suspense>
      </section>
    </PageLayout>
  );
}
