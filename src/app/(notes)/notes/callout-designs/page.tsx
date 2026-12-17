// goatboat: 7d5f5d3f-1218-4442-9986-2e8349d1ecc0
import { Fragment } from "react";
import { MarkdownExample } from "@/components/markdown/MarkdownExample";
import { MarkdownRenderer } from "@/components/markdown/MarkdownRenderer";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { H2, InlineCode, Paragraph } from "@/components/typography";

// Every kind, a title, and one holding more than text
const gallery = `
> [!NOTE]
> Useful information the reader should know, even when skimming.

> [!TIP]
> Helpful advice for doing things better or more easily.

> [!IMPORTANT]
> Key information the reader needs to get it right.

> [!WARNING]
> Urgent information that needs attention to avoid problems.

> [!CAUTION]
> The risks or bad outcomes of an action.

<aside data-kind="warning" title="Only on iOS">

Safari pauses a muted video that scrolls out of view, and doesn't start it again by itself.

</aside>

<aside data-kind="tip" title="Faster builds">

Turn on the cache in **two** places:

\`\`\`ts title="next.config.ts" highlight="3"
export default {
  experimental: {
    turbopackFileSystemCache: true,
  },
}
\`\`\`

- the dev server picks it up on restart
- CI needs its own cache step

</aside>
`;

// Each way of writing one, as written and as rendered
const cases: { title: string; check: string; md: string }[] = [
  {
    title: "Two ways to write one",
    check:
      "GitHub's alert syntax and an aside with the same kind render the same callout. The marker sits alone on the quote's first line, in any case.",
    md: `
> [!caution]
> Deleting a page can't be undone.

<aside data-kind="caution">

Deleting a page can't be undone.

</aside>
`,
  },
  {
    title: "A title",
    check: "The title replaces the kind's name in the label; the icon and colour still say the kind.",
    md: `
<aside data-kind="important" title="Before you deploy">

Run the migrations first, or the new pages have nowhere to go.

</aside>
`,
  },
  {
    title: "No kind",
    check: "An aside with no data-kind is a note.",
    md: `
<aside>

A plain aside, read as a note.

</aside>
`,
  },
  {
    title: "Several paragraphs and a list",
    check: "Blocks inside are spaced as on the page. In alert syntax, a blank line in the quote keeps it one callout.",
    md: `
> [!NOTE]
> The first paragraph.
>
> The second, with \`code\` and a [link](/notes/portable-content-format).
>
> - one
> - two
`,
  },
  {
    title: "A figure and a details",
    check: "A titled code block and something that opens, inside a callout.",
    md: `
<aside data-kind="tip">

<figure title="The request">

\`\`\`http
GET /api/format
\`\`\`

</figure>

<details>
<summary>What comes back</summary>

The format, as JSON.

</details>

</aside>
`,
  },
  {
    title: "A quote that isn't a callout",
    check:
      "A marker that isn't a kind leaves the quote a quote, as on GitHub (goatboat's check rejects it), and so does an ordinary quote.",
    md: `
> [!DANGER]
> Shown as written.

> An ordinary quote.
`,
  },
  {
    title: "In a list",
    check: "A callout inside a list item, in alert syntax, indented with the item.",
    md: `
1. Install the dependencies.
2. Start the server.

   > [!WARNING]
   > It needs port 3000 free.

3. Open the page.
`,
  },
];

/** Callouts: every kind, then every way of writing one. */
export default function CalloutDesignsPage() {
  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        Callouts for page bodies, written as <InlineCode>{'<aside data-kind="…" title="…">'}</InlineCode> or GitHub's{" "}
        <InlineCode>{"> [!NOTE]"}</InlineCode>: a rounded box tinted the kind's colour, with a faint border of it, picked
        from four looks (bar, tint, side and quiet). Under the wide breakpoint, one at the top level runs edge to edge,
        like a code block. The styles are in <InlineCode>src/components/site/callout.module.css</InlineCode>.
      </Paragraph>
      <H2>Every kind</H2>
      <Paragraph>All five, a title, and one holding a code block and a list.</Paragraph>
      {/* rendered straight into the page's PageBody, so they're top-level content and bleed as on a real page */}
      <MarkdownRenderer source={gallery} />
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
