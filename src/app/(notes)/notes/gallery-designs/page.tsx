// goatboat: f68656c8-8c60-4c2a-ad45-60832de2cffe
import { Fragment } from "react";
import { MarkdownExample } from "@/components/markdown/MarkdownExample";
import { type GalleryItem, MediaGallery } from "@/components/site/media-gallery";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { H2, H3, InlineCode, Paragraph } from "@/components/typography";
import type { BodyImages } from "@/lib/goatboat";

const A = "https://assets.jaygriff.com";

// A varied set from the library, as goatboat would send it with a page's body: wide game shots, two tall page
// screenshots, squares, a wide banner and a video with its still frame
const ITEMS: GalleryItem[] = [
  {
    kind: "image",
    src: `${A}/img/6a6108361d2255c6.png`,
    alt: "Three gameplay screenshots of Orbit Turret",
    caption: "Orbit Turret, three phone screenshots",
    width: 3840,
    height: 2160,
  },
  {
    kind: "image",
    src: `${A}/img/6d2f307f9c019af8.png`,
    alt: "A dark photo gallery page titled A World Worth Seeing",
    caption: "A tall page: a photo gallery, whole",
    width: 1280,
    height: 2415,
  },
  {
    kind: "image",
    src: `${A}/img/785b7b3d9e11138f.png`,
    alt: "Thin blue and violet streaks flowing in waves across a dark background",
    width: 920,
    height: 920,
  },
  {
    kind: "video",
    src: `${A}/img/c2b0d0aeaf1a756c.mp4`,
    alt: "Plasma Cosmos animating: blue particle streaks flowing across a square canvas",
    caption: "A video: Plasma Cosmos, seven seconds",
    width: 960,
    height: 540,
    poster: `${A}/img/82d877c8b1fd61e5.png`,
  },
  {
    kind: "image",
    src: `${A}/img/19ae879269664509.png`,
    alt: "A dark dashboard showing one night's sleep",
    caption: "A sleep dashboard",
    width: 1280,
    height: 1472,
  },
  {
    kind: "image",
    src: `${A}/gbg%20thumbnail.png`,
    alt: "Golf Ball Garage",
    caption: "A wide banner",
    width: 1259,
    height: 592,
  },
  {
    kind: "image",
    src: `${A}/img/5978b86a264c34db.png`,
    alt: "The Games page: a wall of glass cards, each showing a screenshot of a browser game",
    caption: "The games wall",
    width: 3840,
    height: 2160,
  },
  {
    kind: "image",
    src: `${A}/img/44a2343dc9d298ad.png`,
    alt: "A dark photo viewer with a collections sidebar and a large misty landscape",
    width: 1280,
    height: 1333,
  },
  {
    kind: "image",
    src: `${A}/img/78690e5aee290684.png`,
    alt: "A dark SaaS landing page, the whole page",
    caption: "A very tall page: a landing page, top to bottom",
    width: 1280,
    height: 3727,
  },
];

// The same items' sizes, by url, for the markdown cases
const IMAGES: BodyImages = Object.fromEntries(
  ITEMS.map(({ src, width, height, alt, poster }) => [src, { width: width ?? null, height: height ?? null, alt, poster }]),
);

// Mosaics of different sets of the items above, by their place in ITEMS: the layout comes from their shapes alone
const mosaics: { name: string; note: string; pick: number[] }[] = [
  { name: "One picture", note: "A lone landscape fills the column.", pick: [0] },
  { name: "Two landscapes", note: "Side by side, one height.", pick: [0, 6] },
  {
    name: "A portrait and two landscapes",
    note: "The portrait beside the two landscapes stacked, like Stammy's.",
    pick: [1, 0, 6],
  },
  { name: "Three landscapes", note: "One wide, then two side by side.", pick: [0, 6, 3] },
  { name: "Squares, a banner and a video", note: "Mixed shapes in rows.", pick: [2, 7, 5, 3] },
  {
    name: "All nine",
    note: "Every item: tall pages are cropped in their tiles (shown whole in the lightbox), so no row towers.",
    pick: [0, 1, 2, 3, 4, 5, 6, 7, 8],
  },
];

// Ways of writing one in a body
const cases: { title: string; check: string; md: string }[] = [
  {
    title: "Written in a body",
    check:
      "Markdown images (a title is the caption in the lightbox), an <img> and a <video>, a blank line between each. The video shows its still frame with a play mark.",
    md: `
<media-gallery>

![Orbit Turret, three phone screenshots](${A}/img/6a6108361d2255c6.png "Orbit Turret, three phone screenshots")

![A sleep dashboard](${A}/img/19ae879269664509.png)

<img src="${A}/img/785b7b3d9e11138f.png" alt="Blue and violet streaks">

<video src="${A}/img/c2b0d0aeaf1a756c.mp4"></video>

</media-gallery>
`,
  },
  {
    title: "Slides, written in a body",
    check: "The same with the slides attribute: one at a time, the title under each.",
    md: `
<media-gallery slides>

![Orbit Turret, three phone screenshots](${A}/img/6a6108361d2255c6.png "Orbit Turret, three phone screenshots")

![A sleep dashboard](${A}/img/19ae879269664509.png "A sleep dashboard")

![The games wall](${A}/img/5978b86a264c34db.png "The games wall")

</media-gallery>
`,
  },
  {
    title: "Images on consecutive lines",
    check: "Without blank lines between them, the images share one paragraph; they're still separate items.",
    md: `
<media-gallery>

![The games wall](${A}/img/5978b86a264c34db.png)
![A photo viewer](${A}/img/44a2343dc9d298ad.png)
![Golf Ball Garage](${A}/gbg%20thumbnail.png)

</media-gallery>
`,
  },
  {
    title: "A gallery in a figure",
    check: "A figure gives the whole gallery a title and a caption.",
    md: `
<figure title="Two tall pages">

<media-gallery>

![A photo gallery page](${A}/img/6d2f307f9c019af8.png)

![A landing page](${A}/img/78690e5aee290684.png)

</media-gallery>

<figcaption>Full-page screenshots: tap one to read it full screen</figcaption>

</figure>
`,
  },
];

/** Galleries: mosaics laid out from the pictures' shapes, slides, then ways of writing one. */
export default function GalleryDesignsPage() {
  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        Galleries for page bodies, written as <InlineCode>{"<media-gallery>"}</InlineCode> listing images and videos
        and nothing else: the layout is worked out from their shapes (<InlineCode>mosaic.ts</InlineCode>).{" "}
        <InlineCode>{"<media-gallery slides>"}</InlineCode> shows them one at a time instead. Tap or click any item to
        open the lightbox: swipe, drag or use the arrow keys to move, Escape or the cross to close.
      </Paragraph>
      <H2>Mosaics</H2>
      {mosaics.map(({ name, note, pick }) => (
        <Fragment key={name}>
          <H3>{name}</H3>
          <Paragraph>{note}</Paragraph>
          <MediaGallery items={pick.map((i) => ITEMS[i])} />
        </Fragment>
      ))}
      <H2>Slides</H2>
      <Paragraph>All nine, one at a time at their own shapes, the next peeking in, with the caption under it.</Paragraph>
      <MediaGallery items={ITEMS} slides />
      <H2>In a body</H2>
      {cases.map(({ title, check, md }) => (
        <Fragment key={title}>
          <H3>{title}</H3>
          <Paragraph>{check}</Paragraph>
          <MarkdownExample source={md} images={IMAGES} />
        </Fragment>
      ))}
    </PageLayout>
  );
}
