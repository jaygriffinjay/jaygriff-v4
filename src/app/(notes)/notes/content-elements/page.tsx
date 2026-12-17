// goatboat: f39e9eb5-3f02-43a4-8180-103e5000b0ee
import { Fragment } from "react";
import { MarkdownExample } from "@/components/markdown/MarkdownExample";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { H2, InlineCode, Paragraph } from "@/components/typography";

const fence = "```";
const IMAGE = "https://assets.jaygriff.com/img/5978b86a264c34db.png";
const VIDEO = "https://assets.jaygriff.com/img/c2b0d0aeaf1a756c.mp4";
const POSTER = "https://assets.jaygriff.com/img/82d877c8b1fd61e5.png";

const cases: { title: string; check: string; md: string }[] = [
  {
    title: "Footnotes",
    check:
      "Two references and their notes. Each number jumps to its note, and each ↩ jumps back to its reference; both land clear of the sticky header. The notes sit under a rule, small and muted, with no visible \"Footnotes\" heading (it's there for screen readers).",
    md: `
The format is markdown first[^markdown], with HTML where markdown has nothing[^html].

[^markdown]: CommonMark and GFM, which is where footnotes come from.
[^html]: An allowlist of it, checked when a change is proposed.
`,
  },
  {
    title: "An image on its own",
    check: "An image alone in its paragraph, with no title: no caption, and no paragraph round it.",
    md: `
![The Games page: a wall of glass cards](${IMAGE})
`,
  },
  {
    title: "An image drawn smaller",
    check:
      "<img width> draws it 320px wide, its height following, so it's narrower than the column: centred, then set left and right by align. Each asks Cloudflare for a file sized to 320px, not the column.",
    md: `
<img src="${IMAGE}" alt="The Games page: a wall of glass cards" width="320">

<img src="${IMAGE}" alt="The Games page: a wall of glass cards" width="320" align="left">

<img src="${IMAGE}" alt="The Games page: a wall of glass cards" width="320" align="right">
`,
  },
  {
    title: "An image with a title",
    check: "The same image with a title: the title becomes its caption, under it, small and muted.",
    md: `
![The Games page: a wall of glass cards](${IMAGE} "The games wall, each card a screenshot of its game")
`,
  },
  {
    title: "A looping video in a figure",
    check:
      "A video with autoplay, loop and muted plays on its own like a GIF, with no controls, and inline on a phone. The figcaption is its caption.",
    md: `
<figure>

<video src="${VIDEO}" autoplay loop muted></video>

<figcaption>Plasma Cosmos, seven seconds of it</figcaption>

</figure>
`,
  },
  {
    title: "A video with controls",
    check: "A video with controls and a poster: the poster shows until you press play.",
    md: `
<video src="${VIDEO}" controls poster="${POSTER}"></video>
`,
  },
  {
    title: "Code in a figure, with markdown in its caption",
    check:
      "Anything can be captioned: here a code block. The caption is written over several lines, so the bold and the code in it work.",
    md: `
<figure>

${fence}ts title="server.ts"
export const port = 3000;
${fence}

<figcaption>

The **whole** server: one \`port\`.

</figcaption>

</figure>
`,
  },
  {
    title: "A table in a figure",
    check: "A table with a caption under it.",
    md: `
<figure>

| Option | What it does |
| --- | --- |
| nolines | No line numbers |
| fit | As wide as the code |

<figcaption>Two of the fence options</figcaption>

</figure>
`,
  },
  {
    title: "A title instead of a caption",
    check:
      "The figure's title attribute: a title above the code, in the caps label look and centred, with no tooltip on hover.",
    md: `
<figure title="Request and response">

${fence}http
GET /api/pages/notes/fence-options
${fence}

${fence}json
{ "title": "Fence options", "status": "published" }
${fence}

</figure>
`,
  },
  {
    title: "A title and a caption",
    check:
      "The title attribute above and the figcaption below, both centred, with the table narrower than the column centred between them.",
    md: `
<figure title="Keys">

| Key | Does |
| :-- | :-- |
| <kbd>Cmd</kbd> + <kbd>K</kbd> | Search |
| <kbd>Esc</kbd> | Close |

<figcaption>The two that work everywhere on the site</figcaption>

</figure>
`,
  },
  {
    title: "A titled image",
    check: "A title above an image works the same way, and an image's own markdown title stays a caption under it.",
    md: `
<figure title="Before">

![The games wall](${IMAGE} "Every card the same size, a screenshot each")

</figure>
`,
  },
  {
    title: "Broken: no blank lines inside the figure",
    check:
      "The figure's tags with no blank lines around its contents: markdown leaves the whole thing as raw HTML, so the image shows as its markdown, ![…](…), not as an image.",
    md: `
<figure>
![The games wall](${IMAGE})
<figcaption>The games wall</figcaption>
</figure>
`,
  },
  {
    title: "Broken: indented contents",
    check:
      "The figure's contents indented the way HTML usually is: four spaces make a code block in markdown, so the image's markdown shows as code.",
    md: `
<figure>

    ![The games wall](${IMAGE})

</figure>
`,
  },
  {
    title: "Broken: markdown in a one-line caption",
    check: "A caption on one line is plain text: its asterisks show as asterisks.",
    md: `
<figure>

![The games wall](${IMAGE})

<figcaption>The **games** wall</figcaption>

</figure>
`,
  },
  {
    title: "Broken: markdown in a summary",
    check: "A summary is always one line of plain text: the asterisks show as asterisks here too.",
    md: `
<details>
<summary>The **long** version</summary>

Inside, markdown **works**.

</details>
`,
  },
];

/** The first elements of the portable content format: footnotes, captioned images, figures and video, written right and wrong. */
export default function ContentElementsPage() {
  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        Footnotes, images, figures and video in a markdown body, written and rendered: each written the right way, then
        with each of the format's rules broken, to see what a broken one looks like. The paragraphs markdown puts round an
        image or a video standing alone are removed in <InlineCode>src/components/markdown/unwrap.ts</InlineCode>.
      </Paragraph>
      {cases.map(({ title, check, md }) => (
        <Fragment key={title}>
          <H2>{title}</H2>
          <Paragraph>{check}</Paragraph>
          <MarkdownExample source={md} />
        </Fragment>
      ))}
    </PageLayout>
  );
}
