// goatboat: 78fef2ee-7204-446b-afa8-5e6cb497d353
import { CodeBlock } from "@/components/code-block/CodeBlock";
import { MediaPlayer } from "@/components/site/media-player";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { CapsLabel, H2, InlineCode, Paragraph } from "@/components/typography";
import styles from "./page.module.css";

const A = "https://assets.jaygriff.com/img";
const VIDEO = `${A}/c2b0d0aeaf1a756c.mp4`;
const POSTER = `${A}/82d877c8b1fd61e5.png`;
const ALT = "Plasma Cosmos animating: blue particle streaks flowing across a square canvas";

type Stage = {
  /** where it happens (goatboat, the site's server, the browser), and the file that does it */
  place: string;
  file?: string;
  name: string;
  note: React.ReactNode;
  code: string;
  language: string;
  highlight?: string;
  diff?: boolean;
};

// One video, from the line that puts it in a page to the player on screen. The three steps on HTML are the site's own
// markdown pipeline run on the source in stage 1 (spread over lines here to read)
const STAGES: Stage[] = [
  {
    place: "goatboat",
    name: "Written",
    note: <>A library video's address, alone on its line. Nothing in the text says it's a video.</>,
    language: "md",
    code: `Here's the Plasma Cosmos animation:

${VIDEO}`,
    highlight: "3",
  },
  {
    place: "goatboat",
    file: "body-images.ts",
    name: "Sent with what the library knows",
    note: (
      <>
        goatboat sends the body as written, and beside it every library file the body names, with what the library
        knows about it: its kind, size, alt text and still frame.
      </>
    ),
    language: "json",
    code: `{
  "body": "Here's the Plasma Cosmos animation:\\n\\n${VIDEO}",
  "images": {
    "${VIDEO}": {
      "kind": "video",
      "width": 960,
      "height": 540,
      "alt": "${ALT}",
      "poster": "${POSTER}"
    }
  }
}`,
    highlight: "5-9",
  },
  {
    place: "Server",
    file: "embeds.ts",
    name: "Marked",
    note: (
      <>
        The markdown becomes a tree of HTML elements. A bare address alone in its paragraph is a link marked{" "}
        <InlineCode>data-embed</InlineCode>: something to draw by what it names, rather than to leave as a link.
      </>
    ),
    language: "html",
    code: `<p>Here's the Plasma Cosmos animation:</p>
<p>
  <a href="${VIDEO}" data-embed>${VIDEO}</a>
</p>`,
    highlight: "3",
  },
  {
    place: "Server",
    file: "media-links.ts",
    name: "Recognised",
    note: <>The marked link names a library file of kind video, so it's drawn as one, as if written as a video tag.</>,
    language: "html",
    code: `<p>Here's the Plasma Cosmos animation:</p>
<p>
  <video src="${VIDEO}" controls></video>
</p>`,
    highlight: "3",
  },
  {
    place: "Server",
    file: "unwrap.ts",
    name: "Unwrapped",
    note: <>The paragraph round it goes: the video is a block of the page, not part of a line of text.</>,
    language: "html",
    code: `<p>Here's the Plasma Cosmos animation:</p>
<video src="${VIDEO}" controls></video>`,
    highlight: "2",
  },
  {
    place: "Server",
    file: "MarkdownRenderer.tsx",
    name: "Made a component",
    note: (
      <>
        Each element becomes a React component. A video becomes <InlineCode>VideoPlayer</InlineCode>, given its size,
        still frame and alt text from what goatboat sent.
      </>
    ),
    language: "tsx",
    code: `<VideoPlayer
  src="${VIDEO}"
  poster="${POSTER}"
  width={960}
  height={540}
  label="${ALT}"
  controls
/>`,
  },
  {
    place: "Server",
    file: "video-player.tsx",
    name: "Handed to the player",
    note: (
      <>
        A video with controls that doesn't play by itself is the site's own player,{" "}
        <InlineCode>MediaPlayer</InlineCode>. A looping clip that plays by itself stays a plain video.
      </>
    ),
    language: "tsx",
    code: `<MediaPlayer
  src="${VIDEO}"
  poster="${POSTER}"
  width={960}
  height={540}
  label="${ALT}"
/>`,
  },
  {
    place: "Server",
    file: "media-player.tsx",
    name: "Rendered to HTML",
    note: (
      <>
        The server sends the player as HTML: the video and its controls over it, its shape in the style so it holds
        its space before anything loads, its state in data attributes for the CSS. The video has no address yet.
      </>
    ),
    language: "html",
    code: `<div class="player" style="--ratio: 960 / 540; --aspect: 1.7778; --width: 960px"
     data-align="center" data-bleed data-paused data-unplayed
     tabindex="0" role="group" aria-label="${ALT}">
  <video class="video" poster="${POSTER}" playsinline preload="metadata"></video>
  <div class="center">
    <button class="bigPlay" aria-label="Play"><svg>…</svg></button>
  </div>
  <div class="controls" inert data-no-swipe>
    <div class="scrubber" role="slider" aria-label="Seek">…</div>
    <div class="row">play, skip back and forward, volume, the time, speed, fullscreen</div>
  </div>
</div>`,
    highlight: "4",
  },
  {
    place: "Browser",
    file: "media-player.tsx",
    name: "Brought to life",
    note: (
      <>
        In the browser, React takes over the HTML and attaches the player's handlers. Only then does the video get
        its address, so nothing it does can happen before the player is listening.
      </>
    ),
    language: "html",
    diff: true,
    code: `- <video class="video" poster="${POSTER}" playsinline preload="metadata"></video>
+ <video class="video" poster="${POSTER}" playsinline preload="metadata"
+        src="${VIDEO}"></video>`,
  },
];

/** Video pipeline: one video's way through the site's code, from a line of markdown to the player on screen. */
export default function VideoPipelinePage() {
  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        One video, from the line of markdown that puts it in a page to the player on screen: what it looks like at each
        stage, and which part of the code changes it.
      </Paragraph>
      <ol className={styles.stages}>
        {STAGES.map(({ place, file, name, note, code, language, highlight, diff }, i) => (
          <li key={name} className={styles.stage}>
            <span className={styles.marker} aria-hidden>
              {i + 1}
            </span>
            <div className={styles.body}>
              <div className={styles.where}>
                <CapsLabel className={styles.place}>{place}</CapsLabel>
                {file && <InlineCode>{file}</InlineCode>}
              </div>
              <H2 className={styles.name}>{name}</H2>
              <Paragraph>{note}</Paragraph>
              <CodeBlock code={code} language={language} highlight={highlight} diff={diff} lineNumbers={false} />
            </div>
          </li>
        ))}
        <li className={styles.stage}>
          <span className={styles.marker} aria-hidden>
            {STAGES.length + 1}
          </span>
          <div className={styles.body}>
            <div className={styles.where}>
              <CapsLabel className={styles.place}>Browser</CapsLabel>
            </div>
            <H2 className={styles.name}>Played</H2>
            <Paragraph>The player itself.</Paragraph>
            <MediaPlayer src={VIDEO} poster={POSTER} width={960} height={540} label={ALT} />
          </div>
        </li>
      </ol>
    </PageLayout>
  );
}
