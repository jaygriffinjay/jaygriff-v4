// goatboat: 9c917d6c-a522-4823-b726-e12f0049deaf
import { Fragment } from "react";
import { Callout } from "@/components/site/callout";
import { MediaPlayer } from "@/components/site/media-player";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { H2, Paragraph } from "@/components/typography";
import styles from "./page.module.css";

const A = "https://assets.jaygriff.com";

// Two library videos: a long one to scrub, and a short one with its still frame
const VIDEOS = [
  {
    name: "A long one",
    note: "Locus, 38 seconds at 1920 by 1080: scrub it, skip, change the speed.",
    src: `${A}/locus-demo.mp4`,
    width: 1920,
    height: 1080,
  },
  {
    name: "A short one with a still",
    note: "Plasma Cosmos, seven seconds at 960 by 540, its poster showing until it plays.",
    src: `${A}/img/c2b0d0aeaf1a756c.mp4`,
    poster: `${A}/img/82d877c8b1fd61e5.png`,
    width: 960,
    height: 540,
    label: "Plasma Cosmos animating: blue particle streaks flowing across a square canvas",
  },
];

/** Video player designs: the site's own video player, on a long video, a short one and in a phone's width. */
export default function VideoPlayerDesignsPage() {
  return (
    <PageLayout>
      <PageHeader />
      <Callout kind="note" title="TL;DR">
        <Paragraph>
          A design test from building this site: its own video player, in place of the browser's. The players below are
          the finished design; try them.
        </Paragraph>
      </Callout>
      <Paragraph>
        Every video a reader plays gets the site's own controls instead of the browser's, their icons in blue dots,
        drawn straight over the picture with a dark shade under them. The seek bar is a row of dots too, blue as far as
        it's played, and two rows under the pointer. Until it first plays there are no controls, only a big dotted
        triangle in the middle on a soft dark halo, turning white under the pointer; it comes back at the end. A play or
        pause after that shows its mark for a moment, growing as it fades, so a paused frame is left clear. The controls fade while it plays and the pointer is still. On a phone, a tap on a
        playing video shows or hides them, with pause in the middle. Click a player, then try the keys: space or k
        plays, ← → five seconds, j and l ten, ↑ ↓ volume, m mutes, f fullscreen, , and . the speed, 0 to 9 a tenth of
        the way each.
      </Paragraph>
      {VIDEOS.map(({ name, note, ...video }) => (
        <Fragment key={video.src}>
          <H2>{name}</H2>
          <Paragraph>{note}</Paragraph>
          <MediaPlayer {...video} />
        </Fragment>
      ))}
      <H2>In a phone's width</H2>
      <Paragraph>A narrow frame drops skipping, so play, volume, the time, speed and fullscreen fit.</Paragraph>
      <div className={styles.narrow}>
        <MediaPlayer src={VIDEOS[1].src} poster={VIDEOS[1].poster} width={960} height={540} />
      </div>
    </PageLayout>
  );
}
