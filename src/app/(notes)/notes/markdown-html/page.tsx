// goatboat: 451852a7-8e81-4f7b-b1cc-a9d3c56ae3c3
import { Fragment } from "react";
import { CodeBlock } from "@/components/code-block/CodeBlock";
import { PageBody } from "@/components/layout/PageBody";
import { MarkdownRenderer } from "@/components/markdown/MarkdownRenderer";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { CapsLabel, H2, InlineCode, Paragraph } from "@/components/typography";
import styles from "./page.module.css";

const fence = "```";

const cases: { title: string; check: string; md: string }[] = [
  {
    title: "Less-than signs in prose",
    check: "Every < here is text, not a tag: all of it should read exactly as written.",
    md: `
If a < b and x<y, then 1 <2. An arrow <- and a fake tag <3 stay text too.
`,
  },
  {
    title: "HTML the format allows",
    check:
      "Keys, superscript, subscript and a highlight, then a details that opens. They come through as real elements; their styling comes in a later step, so they may look plain for now.",
    md: `
Press <kbd>Cmd</kbd> <kbd>K</kbd>, square it with x<sup>2</sup>, drink H<sub>2</sub>O, and <mark>**highlight**</mark> this.

<details>
<summary>The long version</summary>

Markdown **works** in here.

</details>
`,
  },
  {
    title: "Elements the format doesn't know",
    check:
      "An unknown custom element and a component name: the tags go, their text stays. You should read both sentences, with no box or tabs around them.",
    md: `
<fancy-box>This sentence was inside a fancy-box.</fancy-box>

<Tabs>And this one inside a Tabs component.</Tabs>
`,
  },
  {
    title: "Scripts",
    check: "A script on its own and one in a sentence: both gone with their contents. No alert, and no alert(1) text left behind.",
    md: `
<script>alert(1)</script>

Before <script>alert(2)</script> after.
`,
  },
  {
    title: "Styles",
    check:
      "A style block, a style attribute and a class: all dropped. Nothing on the page turns red, and the highlight looks like any other.",
    md: `
<style>p { color: red }</style>

A <mark style="color: red">highlight with a style</mark> and a <mark class="red">highlight with a class</mark>.
`,
  },
  {
    title: "Frames",
    check: "An iframe: gone entirely. There should be nothing between the two sentences.",
    md: `
Before the frame.

<iframe src="https://example.com" width="400" height="200"></iframe>

After the frame.
`,
  },
  {
    title: "Handlers and script links",
    check:
      "A key with a click handler and a link to javascript:. The key stays, without its handler (clicking it does nothing); the link keeps its text but loses its target.",
    md: `
Click <kbd onclick="alert(3)">this key</kbd>, or [this link](javascript:alert(4)).
`,
  },
  {
    title: "Stray and unclosed tags",
    check:
      "A closing tag with no opening, and a highlight never closed. The stray tag disappears; the unclosed highlight ends with its paragraph, and the next paragraph is plain.",
    md: `
Some text </div> and more text.

This <mark>highlight is never closed.

This paragraph should not be highlighted.
`,
  },
  {
    title: "Markdown, unchanged",
    check:
      "Everything markdown itself produces, which the allowlist has to keep: this should look exactly as it did before HTML was turned on.",
    md: `
Text with **bold**, *italic*, ~~struck~~, \`code\`, a [link](/notes), an autolink <https://jaygriff.com> and a footnote.[^1]

- [x] A finished task
- [ ] One to do

3. A list that starts at three
4. And goes on

| Left | Centre | Right |
| :--- | :---: | ---: |
| a | b | c |

> A quote.

${fence}ts
const less = 1 < 2;
${fence}

[^1]: The footnote, with a link back up.
`,
  },
];

/** Markdown with HTML in it, run through the renderer's allowlist: what's kept, what's unwrapped and what's removed. */
export default function MarkdownHtmlPage() {
  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        Each case shows a markdown body as written, then as the site renders it. HTML in a body is parsed into real
        elements, then cut down to the format's allowlist (<InlineCode>src/components/markdown/allowlist.ts</InlineCode>
        ): elements it doesn't know are unwrapped, scripts, styles and frames are removed with their contents, and
        attributes it doesn't list are dropped.
      </Paragraph>
      {cases.map(({ title, check, md }) => (
        <Fragment key={title}>
          <H2>{title}</H2>
          <Paragraph>{check}</Paragraph>
          <CapsLabel>Written</CapsLabel>
          <CodeBlock code={md.trim()} language="md" />
          <CapsLabel>Rendered</CapsLabel>
          {/* a PageBody of its own, so the output is spaced exactly as on a real page, where markdown renders straight into one */}
          <PageBody className={styles.rendered}>
            <MarkdownRenderer source={md} />
          </PageBody>
        </Fragment>
      ))}
    </PageLayout>
  );
}
