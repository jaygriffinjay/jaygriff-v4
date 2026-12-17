// goatboat: a5c28026-a8b2-479b-971c-b68f37c299b3
import { Fragment } from "react";
import { MarkdownExample } from "@/components/markdown/MarkdownExample";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { H2, InlineCode, Paragraph } from "@/components/typography";

const fence = "```";

const cases: { title: string; check: string; md: string }[] = [
  {
    title: "Two files",
    check: "One block with a tab for each file, named by its title, and an explorer when expanded on a wide screen.",
    md: `
<code-block>

${fence}ts title="src/server.ts"
export const port = 3000;
${fence}

${fence}ts title="src/client.ts"
const res = await fetch("/api");
${fence}

</code-block>
`,
  },
  {
    title: "Options on the block",
    check: "fit and nolines on the code-block apply to every file: as wide as the widest code, no line numbers on either tab.",
    md: `
<code-block fit nolines>

${fence}json title="package.json"
{ "name": "demo", "private": true }
${fence}

${fence}json title="tsconfig.json"
{ "strict": true }
${fence}

</code-block>
`,
  },
  {
    title: "noheader",
    check: "No header bar, but the tabs stay, since they're how to reach the second file; copy and wrap float over the code.",
    md: `
<code-block noheader>

${fence}sh title="install.sh"
npm install
${fence}

${fence}sh title="dev.sh"
npm run dev
${fence}

</code-block>
`,
  },
  {
    title: "A fence with no title",
    check: "A file with no title is named by its language: the second tab reads Shell.",
    md: `
<code-block>

${fence}ts title="src/run.ts"
spawn("npm", ["test"]);
${fence}

${fence}sh
npm test
${fence}

</code-block>
`,
  },
  {
    title: "One fence",
    check: "A code-block holding one fence looks the same as the fence written on its own, which is drawn below it.",
    md: `
<code-block>

${fence}ts title="src/one.ts"
export const one = 1;
${fence}

</code-block>

${fence}ts title="src/one.ts"
export const one = 1;
${fence}
`,
  },
  {
    title: "A fence's own options",
    check:
      "Inside a code-block, a fence keeps its title, but its other options don't apply: the block's do. Both files have line numbers, though the first fence says nolines, and the block spans the column, though the second says fit.",
    md: `
<code-block>

${fence}ts title="a.ts" nolines
const a = 1;
${fence}

${fence}ts title="b.ts" fit
const b = 2;
${fence}

</code-block>
`,
  },
  {
    title: "Under a title",
    check: "A code-block in a figure with a title (its title attribute), as for a single fence.",
    md: `
<figure title="Request and response">

<code-block>

${fence}http title="request.http"
GET /api/pages/notes/code-block
${fence}

${fence}json title="response.json"
{ "title": "Code blocks" }
${fence}

</code-block>

</figure>
`,
  },
  {
    title: "Fitted, under a title and over a caption",
    check:
      "A fitted code-block in a figure with both a title (its title attribute) and a caption (its figcaption): narrower than the column, centred between them.",
    md: `
<figure title="Two small files">

<code-block fit>

${fence}ts title="a.ts"
export const a = 1;
${fence}

${fence}ts title="b.ts"
export const b = 2;
${fence}

</code-block>

<figcaption>Each as short as it gets</figcaption>

</figure>
`,
  },
  {
    title: "Text between the fences",
    check:
      "A code-block holds only fences. The sentence between these two is left out, and the block shows its two files. goatboat will reject this when checking is built.",
    md: `
<code-block>

${fence}ts title="a.ts"
const a = 1;
${fence}

This sentence isn't a file.

${fence}ts title="b.ts"
const b = 2;
${fence}

</code-block>
`,
  },
  {
    title: "No blank lines inside",
    check:
      "Without blank lines inside the tags, markdown never reads the fences: they stay raw text, and the code-block, with no fence in it, shows that text as it is. This is the mistake the blank-line rule prevents.",
    md: `
<code-block>
${fence}ts title="a.ts"
const a = 1;
${fence}
</code-block>
`,
  },
  {
    title: "No blank line before",
    check:
      "Right after a paragraph, with no blank line between, markdown doesn't see the code-block as a block: the tag goes into the paragraph, and the fences render as two separate blocks.",
    md: `
The files:
<code-block>

${fence}ts title="a.ts"
const a = 1;
${fence}

${fence}ts title="b.ts"
const b = 2;
${fence}

</code-block>
`,
  },
  {
    title: "Indented contents",
    check:
      "Indenting the fences, the way HTML usually is, makes them an indented code block in markdown: no files, the backticks shown as code. Contents sit flush left.",
    md: `
<code-block>

    ${fence}ts title="a.ts"
    const a = 1;
    ${fence}

</code-block>
`,
  },
];

/** The code-block element: several fences shown as one multi-file code block, and what happens when it's written wrong. */
export default function CodeBlockPage() {
  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        A <InlineCode>{"<code-block>"}</InlineCode> in a body holds several code fences and shows them as one block,
        a file each. Each fence's <InlineCode>title</InlineCode> is its file's path; the block takes{" "}
        <InlineCode>nolines</InlineCode>, <InlineCode>noheader</InlineCode> and <InlineCode>fit</InlineCode> for all
        of them. The renderer maps it in <InlineCode>src/components/markdown/MarkdownRenderer.tsx</InlineCode>. Like
        any block element in a body, it needs a blank line before and after each tag, and its contents flush left.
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
