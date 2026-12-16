// goatboat: 6c480dd4-b91c-4746-abf6-f55af4d6f54d
import { Fragment } from "react";
import { CodeBlock } from "@/components/code-block/CodeBlock";
import { PageBody } from "@/components/layout/PageBody";
import { MarkdownRenderer } from "@/components/markdown/MarkdownRenderer";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { CapsLabel, H2, InlineCode, Paragraph } from "@/components/typography";
import type { BodyImages } from "@/lib/goatboat";
import { PAINTING, PORTRAIT } from "@/lib/site-images";
import CodeFigure from "./_cases/code-figure";
import codeFigureSource from "./_cases/code-figure.tsx?raw";
import Details from "./_cases/details";
import detailsSource from "./_cases/details.tsx?raw";
import Edits from "./_cases/edits";
import editsSource from "./_cases/edits.tsx?raw";
import Image from "./_cases/image";
import imageSource from "./_cases/image.tsx?raw";
import Inline from "./_cases/inline";
import inlineSource from "./_cases/inline.tsx?raw";
import Lists from "./_cases/lists";
import listsSource from "./_cases/lists.tsx?raw";
import Quote from "./_cases/quote";
import quoteSource from "./_cases/quote.tsx?raw";
import SmallImages from "./_cases/small-images";
import smallImagesSource from "./_cases/small-images.tsx?raw";
import SmallVideos from "./_cases/small-videos";
import smallVideosSource from "./_cases/small-videos.tsx?raw";
import Table from "./_cases/table";
import tableSource from "./_cases/table.tsx?raw";
import Video from "./_cases/video";
import videoSource from "./_cases/video.tsx?raw";
import styles from "./page.module.css";

const fence = "```";

// A library video with a poster, 960×540
const CLIP = "https://assets.jaygriff.com/img/c2b0d0aeaf1a756c.mp4";
const STILL = "https://assets.jaygriff.com/img/82d877c8b1fd61e5.png";
// The same video standing in for a small one: given as 320 wide, under its own url so it can have its own size
const SMALL_CLIP = `${CLIP}?small`;

// The body's images by url, as goatboat sends them with a real page, so a body's image is drawn as it is there. The
// portrait stands in for a small image: it's given as 240 wide, so it's drawn (and fetched) at that size
const images: BodyImages = {
  [PAINTING]: { width: 1280, height: 722, alt: null },
  [PORTRAIT]: { width: 240, height: 240, alt: null },
  [CLIP]: { width: 960, height: 540, alt: null, poster: STILL },
  [SMALL_CLIP]: { width: 320, height: 180, alt: null, poster: STILL },
};

type Case = {
  title: string;
  check: string;
  /** The case written as markdown in a body */
  md: string;
  /** The same written as HTML in a body */
  html: string;
  /** The same written with the site's components, and that file's source */
  Tsx: () => React.ReactNode;
  tsx: string;
  file: string;
};

const cases: Case[] = [
  {
    title: "Inline text",
    check: "Bold, italic, struck, code and a link. Markdown's ~~ makes a del, the HTML and TSX an s; they should look the same.",
    md: `
A paragraph with **bold**, *italic*, ~~struck~~, \`code\` and a [link](/notes).
`,
    html: `
<p>A paragraph with <strong>bold</strong>, <em>italic</em>, <s>struck</s>, <code>code</code> and a <a href="/notes">link</a>.</p>
`,
    Tsx: Inline,
    tsx: inlineSource,
    file: "inline.tsx",
  },
  {
    title: "Lists",
    check: "A nested list, then an ordered list counting from 3.",
    md: `
- Fruit
  - Apples
  - Pears
- Bread

3. Third
4. Fourth
`,
    html: `
<ul>
<li>Fruit
<ul>
<li>Apples</li>
<li>Pears</li>
</ul>
</li>
<li>Bread</li>
</ul>
<ol start="3">
<li>Third</li>
<li>Fourth</li>
</ol>
`,
    Tsx: Lists,
    tsx: listsSource,
    file: "lists.tsx",
  },
  {
    title: "A quote",
    check: "A quote of two paragraphs, the second its source in italics.",
    md: `
> Make it work, make it right, make it fast.
>
> *Kent Beck*
`,
    html: `
<blockquote>
<p>Make it work, make it right, make it fast.</p>
<p><em>Kent Beck</em></p>
</blockquote>
`,
    Tsx: Quote,
    tsx: quoteSource,
    file: "quote.tsx",
  },
  {
    title: "A table",
    check: "Three columns on the width curve, the second centred and the third right-aligned with its digits lined up.",
    md: `
| Item | Count | Price |
| :--- | :---: | ---: |
| apples | 3 | 1.50 |
| a much longer item name | 12 | 18.00 |
`,
    html: `
<table>
<thead>
<tr><th>Item</th><th align="center">Count</th><th align="right">Price</th></tr>
</thead>
<tbody>
<tr><td>apples</td><td align="center">3</td><td align="right">1.50</td></tr>
<tr><td>a much longer item name</td><td align="center">12</td><td align="right">18.00</td></tr>
</tbody>
</table>
`,
    Tsx: Table,
    tsx: tableSource,
    file: "table.tsx",
  },
  {
    title: "An image with a caption",
    check:
      "A captioned image, as wide as the column. The page passes the renderer the image's size, as goatboat does for a real body, so all three are next/image at the same size.",
    md: `
![A drawing in Paint](${PAINTING} "Drawn in Paint, the first picture on the site")
`,
    html: `
<figure>
<img src="${PAINTING}" alt="A drawing in Paint">
<figcaption>Drawn in Paint, the first picture on the site</figcaption>
</figure>
`,
    Tsx: Image,
    tsx: imageSource,
    file: "image.tsx",
  },
  {
    title: "Small images",
    check:
      "Three images narrower than the column: centred, then on the left and on the right. Markdown has no way to place an image, so its last two are HTML's <img align>.",
    md: `
![My portrait](${PORTRAIT})

<img src="${PORTRAIT}" alt="My portrait" align="left">

<img src="${PORTRAIT}" alt="My portrait" align="right">
`,
    html: `
<img src="${PORTRAIT}" alt="My portrait">
<img src="${PORTRAIT}" alt="My portrait" align="left">
<img src="${PORTRAIT}" alt="My portrait" align="right">
`,
    Tsx: SmallImages,
    tsx: smallImagesSource,
    file: "small-images.tsx",
  },
  {
    title: "A video",
    check:
      "A video with controls, showing its still frame before it plays. The body names only the file: goatboat sends a library video's size and poster with the body, so it holds its shape before it loads and runs edge to edge on a phone from the start.",
    md: `
<video controls src="${CLIP}"></video>
`,
    html: `
<video controls src="${CLIP}"></video>
`,
    Tsx: Video,
    tsx: videoSource,
    file: "video.tsx",
  },
  {
    title: "Small videos",
    check:
      "Three videos narrower than the column: centred, then on the left and on the right, placed with align as images are. Small, they stay in the column on a phone.",
    md: `
<video controls src="${SMALL_CLIP}"></video>

<video controls src="${SMALL_CLIP}" align="left"></video>

<video controls src="${SMALL_CLIP}" align="right"></video>
`,
    html: `
<video controls src="${SMALL_CLIP}"></video>
<video controls src="${SMALL_CLIP}" align="left"></video>
<video controls src="${SMALL_CLIP}" align="right"></video>
`,
    Tsx: SmallVideos,
    tsx: smallVideosSource,
    file: "small-videos.tsx",
  },
  {
    title: "Code under a title",
    check: "Two code blocks under one title, in the caps label look. In HTML, a code block is a pre holding a code with its language as a class.",
    md: `
<figure>

<figcaption>Request and response</figcaption>

${fence}http
GET /api/pages/notes/fence-options
${fence}

${fence}json
{ "title": "Fence options" }
${fence}

</figure>
`,
    html: `
<figure>
<figcaption>Request and response</figcaption>
<pre><code class="language-http">GET /api/pages/notes/fence-options</code></pre>
<pre><code class="language-json">{ "title": "Fence options" }</code></pre>
</figure>
`,
    Tsx: CodeFigure,
    tsx: codeFigureSource,
    file: "code-figure.tsx",
  },
  {
    title: "Edits",
    check: "A change of words, then a paragraph added whole: the range's tint and its + in the gutter.",
    md: `
The cache lasts <del>a day</del> <ins>an hour</ins>.

<ins>

A paragraph added whole.

</ins>
`,
    html: `
<p>The cache lasts <del>a day</del> <ins>an hour</ins>.</p>
<ins>
<p>A paragraph added whole.</p>
</ins>
`,
    Tsx: Edits,
    tsx: editsSource,
    file: "edits.tsx",
  },
  {
    title: "Details",
    check: "Closed until its summary is clicked; inside, a paragraph with bold.",
    md: `
<details>
<summary>The long version</summary>

Inside, the text is **prose** like any other.

</details>
`,
    html: `
<details>
<summary>The long version</summary>
<p>Inside, the text is <strong>prose</strong> like any other.</p>
</details>
`,
    Tsx: Details,
    tsx: detailsSource,
    file: "details.tsx",
  },
];

/** One thing written three ways (markdown in a body, HTML in a body, TSX with the site's components), each rendered. */
export default function MdHtmlTsxPage() {
  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        Each case is one piece of content written three ways: as markdown in a goatboat body, as HTML in a body, and
        as TSX with the site's components in a code page. The first two go through{" "}
        <InlineCode>MarkdownRenderer</InlineCode>; the third renders as it is. All three should look the same, and
        where one differs, a mapping or a style is missing. The TSX shown is the file that renders, read as text.
      </Paragraph>
      {cases.map(({ title, check, md, html, Tsx, tsx, file }) => (
        <Fragment key={title}>
          <H2>{title}</H2>
          <Paragraph>{check}</Paragraph>
          <CodeBlock
            files={[
              { path: "body.md", content: md.trim() },
              { path: "body.html", content: html.trim() },
              { path: file, content: tsx.trim() },
            ]}
          />
          <CapsLabel>Markdown</CapsLabel>
          {/* each rendering is a PageBody of its own, spaced exactly as on a real page */}
          <PageBody className={styles.rendered}>
            <MarkdownRenderer source={md} images={images} />
          </PageBody>
          <CapsLabel>HTML</CapsLabel>
          <PageBody className={styles.rendered}>
            <MarkdownRenderer source={html} images={images} />
          </PageBody>
          <CapsLabel>TSX</CapsLabel>
          <PageBody className={styles.rendered}>
            <Tsx />
          </PageBody>
        </Fragment>
      ))}
    </PageLayout>
  );
}
