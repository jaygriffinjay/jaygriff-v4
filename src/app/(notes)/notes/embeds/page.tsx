// goatboat: 02cf46f8-df88-42f1-91d8-dac9640e6bb7
import { Fragment } from "react";
import { MarkdownExample } from "@/components/markdown/MarkdownExample";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { H2, H3, InlineCode, Paragraph } from "@/components/typography";
import type { BodyImages } from "@/lib/goatboat";

const SITE = "https://jaygriff.com";
const A = "https://assets.jaygriff.com/img";

// Library files, as goatboat sends them with a page's body: a wide screenshot, a square and a video with its still
const IMAGES: BodyImages = {
  [`${A}/6a6108361d2255c6.png`]: {
    kind: "image",
    width: 3840,
    height: 2160,
    alt: "Three gameplay screenshots of Orbit Turret",
    poster: null,
  },
  [`${A}/785b7b3d9e11138f.png`]: {
    kind: "image",
    width: 920,
    height: 920,
    alt: "Thin blue and violet streaks flowing in waves across a dark background",
    poster: null,
  },
  [`${A}/c2b0d0aeaf1a756c.mp4`]: {
    kind: "video",
    width: 960,
    height: 540,
    alt: "Plasma Cosmos animating: blue particle streaks flowing across a square canvas",
    poster: `${A}/82d877c8b1fd61e5.png`,
  },
};

// Each way of writing a link alone on its line, and where it's written: which embed and which stay links
const cases: { group: string; title: string; check: string; md: string }[] = [
  {
    group: "Embeds",
    title: "A library image",
    check: "An image's URL from the library: the image at its size, with the library's alt text.",
    md: `${A}/6a6108361d2255c6.png`,
  },
  {
    group: "Embeds",
    title: "A library video",
    check: "A video's URL from the library: the player, at its shape, showing its still frame.",
    md: `${A}/c2b0d0aeaf1a756c.mp4`,
  },
  {
    group: "Embeds",
    title: "A library file in a figure",
    check: "A figure's title over the image and its caption under it.",
    md: `<figure title="A square">

${A}/785b7b3d9e11138f.png

<figcaption>Plasma waves, from the library</figcaption>

</figure>`,
  },
  {
    group: "Embeds",
    title: "A gallery of links",
    check: "Library files' URLs one to a line in a gallery: each is an item, opening in the lightbox.",
    md: `<media-gallery>

${A}/6a6108361d2255c6.png
${A}/785b7b3d9e11138f.png
${A}/c2b0d0aeaf1a756c.mp4

</media-gallery>`,
  },
  {
    group: "Embeds",
    title: "A bare URL",
    check: "An artifact's URL alone in its paragraph: a card with its picture, playing fullscreen when pressed.",
    md: `${SITE}/gems/hush`,
  },
  {
    group: "Embeds",
    title: "In angle brackets",
    check: "The same, written as a CommonMark autolink.",
    md: `<${SITE}/gems/plasma-cosmos>`,
  },
  {
    group: "Embeds",
    title: "Between paragraphs",
    check: "Text, the card, text: spaced like any block.",
    md: `Here's the puzzle I made last week:

${SITE}/gems/blocks

Drag the pieces onto the board; full rows and columns clear.`,
  },
  {
    group: "Embeds",
    title: "In a figure",
    check: "A figure's title over the card and its caption under it.",
    md: `<figure title="A game">

${SITE}/gems/pour

<figcaption>Every level is checked to be solvable</figcaption>

</figure>`,
  },
  {
    group: "Embeds",
    title: "In a callout",
    check: "Directly in a callout, written in GitHub's alert syntax and as an aside.",
    md: `> [!TIP]
> Try this one:
>
> ${SITE}/gems/weave

<aside data-kind="note">

${SITE}/gems/gradient

</aside>`,
  },
  {
    group: "Links",
    title: "A markdown link to the URL",
    check: "[url](url) keeps it a plain link, alone on its line.",
    md: `[${SITE}/gems/hush](${SITE}/gems/hush)`,
  },
  {
    group: "Links",
    title: "A link with text",
    check: "A link with its own text stays a link, alone or in a sentence.",
    md: `[Hush, the new game](${SITE}/gems/hush)

[Hush](${SITE}/gems/hush) is a quiet lights-out puzzle.`,
  },
  {
    group: "Links",
    title: "In a sentence",
    check: "A URL in the middle of text is an ordinary link.",
    md: `Play it at ${SITE}/gems/hush when you have a minute.`,
  },
  {
    group: "Links",
    title: "In a list",
    check: "A URL alone in a list item stays a link, so a list of links never turns into a stack of cards.",
    md: `- ${SITE}/gems/hush
- ${SITE}/gems/blocks`,
  },
  {
    group: "Links",
    title: "In a quote",
    check: "A URL alone in a plain quote stays a link.",
    md: `> ${SITE}/gems/hush`,
  },
  {
    group: "Not embedded yet",
    title: "A page that isn't an artifact",
    check: "One of the site's notes: a link, until preview cards arrive.",
    md: `${SITE}/notes/portable-content-format`,
  },
  {
    group: "Not embedded yet",
    title: "A page that doesn't exist",
    check: "A site URL with nothing there: a link (goatboat's check will reject it).",
    md: `${SITE}/gems/no-such-game`,
  },
  {
    group: "Not embedded yet",
    title: "A file that isn't in the library",
    check: "An assets URL goatboat sends nothing for: a link, since there's no size or kind to draw it by.",
    md: `${A}/0000000000000000.png`,
  },
  {
    group: "Not embedded yet",
    title: "Two URLs in one paragraph",
    check: "Outside a gallery, two URLs on consecutive lines share a paragraph, so neither is alone: both stay links.",
    md: `${A}/6a6108361d2255c6.png
${A}/785b7b3d9e11138f.png`,
  },
  {
    group: "Not embedded yet",
    title: "Another site",
    check: "Any other host: a link, until YouTube and preview cards arrive.",
    md: `https://github.com/remarkjs/remark-gfm`,
  },
];

const groups = [...new Set(cases.map((c) => c.group))];

/** Embeds: each way of writing a link alone on its line, which embed and which stay links. */
export default function EmbedsPage() {
  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        A full URL alone in its paragraph is an embed, chosen by what it names; any link written as{" "}
        <InlineCode>[text](url)</InlineCode> stays a link. So far two kinds embed: a library image or video, drawn as
        the image or the video's player, and one of the site's artifacts, as a card that plays it. Anywhere but the
        site, each is still a link.
      </Paragraph>
      {groups.map((group) => (
        <Fragment key={group}>
          <H2>{group}</H2>
          {cases
            .filter((c) => c.group === group)
            .map(({ title, check, md }) => (
              <Fragment key={title}>
                <H3>{title}</H3>
                <Paragraph>{check}</Paragraph>
                <MarkdownExample source={md} images={IMAGES} />
              </Fragment>
            ))}
        </Fragment>
      ))}
    </PageLayout>
  );
}
