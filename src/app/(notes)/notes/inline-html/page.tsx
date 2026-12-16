// goatboat: fcf6f54c-cdce-4f09-b15b-ff4d7d07330f
import { Fragment } from "react";
import { MarkdownExample } from "@/components/markdown/MarkdownExample";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { H2, InlineCode, Paragraph } from "@/components/typography";

const cases: { title: string; check: string; md: string }[] = [
  {
    title: "Struck text",
    check:
      "Markdown's ~~ makes a del; HTML from elsewhere may use s or del. All three should be the same plain strike, in the text's own colour.",
    md: `
Markdown's ~~struck~~, an HTML <s>s</s> and an HTML <del>del</del>.
`,
  },
  {
    title: "Added text",
    check: "An ins on its own: a green tint, with no underline.",
    md: `
The guide now covers <ins>video and audio</ins> as well.
`,
  },
  {
    title: "An edit",
    check:
      "A del straight before an ins is an edit: the removed words on a red tint after a −, the added words on a green tint after a +, like the changed words in a diff. No strike. The second carries a link to why and when, which don't show.",
    md: `
The cache lasts <del>a day</del> <ins>an hour</ins>.

Pages render <del cite="https://jaygriff.com/notes/portable-content-format" datetime="2026-12-16">without HTML</del> <ins cite="https://jaygriff.com/notes/portable-content-format" datetime="2026-12-16">with the HTML the format allows</ins>.
`,
  },
  {
    title: "Edits in a list",
    check: "Each item's pair is coloured; the last item's lone strike is not.",
    md: `
- Runs on <del>Node 20</del> <ins>Node 22</ins>
- Deploys to <del>a VPS</del> <ins>Vercel</ins>
- ~~Has a light mode~~
`,
  },
  {
    title: "A changed paragraph",
    check:
      "A del and an ins around whole paragraphs are ranges, like a diff's changed lines: the old paragraph on a faint red with a − in a gutter beside its first line, the new on a faint green with a +. Inside each, the words that changed are marked again in the stronger tint, with no marker of their own: the range's says it.",
    md: `
<del>

The cache lasts <del>a day</del>, and pages are rendered <del>on every request</del>.

</del>
<ins>

The cache lasts <ins>an hour</ins>, and pages are rendered <ins>once and then served from the cache</ins>.

</ins>
`,
  },
  {
    title: "A changed list",
    check:
      "Ranges around a paragraph and a list: one marker for the whole range, the list's bullets inside the gutter's edge, changed words in the stronger tint with no marker, and the blocks inside spaced like the page's.",
    md: `
<del>

Before deploying:

- Run the tests
- Build <del>locally</del>

</del>
<ins>

Before deploying:

- Run the tests
- Build <ins>in CI</ins>
- <ins>Check the preview</ins>

</ins>
`,
  },
  {
    title: "A strike with words before the insertion",
    check:
      "A del and an ins with text between them still count as a pair: CSS skips text when it looks for the next element. Both halves are coloured here, which reads fine as long as they're one edit.",
    md: `
It took <del>three</del> weeks, not <ins>two</ins>.
`,
  },
  {
    title: "Bold and italic from elsewhere",
    check: "HTML's b and i look exactly like markdown's ** and *: each pair should match.",
    md: `
**Markdown bold** and <b>HTML b</b>. *Markdown italic* and <i>HTML i</i>.
`,
  },
  {
    title: "Underline and fine print",
    check: "An underline with a little room under the text, and fine print, smaller and muted.",
    md: `
Some <u>underlined</u> text.

<small>Fine print: prices may change.</small>
`,
  },
];

/** The inline HTML a page body may use for edits, strikes and text from elsewhere, written and rendered. */
export default function InlineHtmlPage() {
  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        Inline HTML a body may write besides markdown: edits (<InlineCode>del</InlineCode> and{" "}
        <InlineCode>ins</InlineCode>), and what HTML from other places uses where markdown has its own syntax (
        <InlineCode>s</InlineCode>, <InlineCode>b</InlineCode>, <InlineCode>i</InlineCode>) or none (
        <InlineCode>u</InlineCode>, <InlineCode>small</InlineCode>). Their looks are in{" "}
        <InlineCode>src/styles/content.css</InlineCode>.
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
