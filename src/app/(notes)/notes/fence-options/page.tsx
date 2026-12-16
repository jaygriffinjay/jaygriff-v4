// goatboat: 6ae278ae-9e47-4213-af21-6b8c1b4ea88f
import { Fragment } from "react";
import { MarkdownExample } from "@/components/markdown/MarkdownExample";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { H2, InlineCode, Paragraph } from "@/components/typography";

const fence = "```";

const cases: { title: string; check: string; md: string }[] = [
  {
    title: "No options",
    check: "A plain fence, as every body has today: a header with the language, line numbers, the full column.",
    md: `
${fence}ts
export const port = 3000;
${fence}
`,
  },
  {
    title: "title",
    check: "The header shows the file name, with its icon, instead of just the language.",
    md: `
${fence}ts title="src/server.ts"
export const port = 3000;
${fence}
`,
  },
  {
    title: "nolines",
    check: "No line numbers down the left.",
    md: `
${fence}sh nolines
npm install
npm run dev
${fence}
`,
  },
  {
    title: "noheader",
    check: "No header bar; copy and wrap float over the code's top right.",
    md: `
${fence}css noheader
.card { padding: 1rem; }
${fence}
`,
  },
  {
    title: "fit",
    check: "The block is as wide as its code, not the column.",
    md: `
${fence}json fit
{ "ok": true }
${fence}
`,
  },
  {
    title: "Several at once",
    check: "A title, no line numbers, as wide as the code: options combine in any order.",
    md: `
${fence}tsx fit nolines title="app/page.tsx"
export default function Page() {}
${fence}
`,
  },
  {
    title: "Other ways to quote",
    check:
      "Single quotes, and a value with no quotes at all, as HTML allows: both titles should show. The second has a space around its =, which HTML allows too.",
    md: `
${fence}ts title='lib/db.ts'
export const db = connect();
${fence}

${fence}ts title = lib/cache.ts
export const cache = new Map();
${fence}
`,
  },
  {
    title: "An option the format doesn't know",
    check:
      "highlight and copy aren't options: they're dropped, and the block looks like a plain fence with its title. goatboat will reject them when checking is built.",
    md: `
${fence}ts title="a.ts" highlight="1-2" copy
const a = 1;
const b = 2;
${fence}
`,
  },
  {
    title: "A title never closed",
    check:
      "A title whose quote never closes doesn't take the rest of the line: there's no title, and the nolines after it still works. goatboat will reject this one too.",
    md: `
${fence}ts title="a.ts nolines
const a = 1;
${fence}
`,
  },
  {
    title: "Options with no language",
    check:
      "The first word after the backticks is always the language, so here title=\"notes.txt\" is read as one, and nothing is highlighted or titled. A fence with options needs a language first; text works when there isn't one.",
    md: `
${fence}title="notes.txt"
Just some text.
${fence}

${fence}text title="notes.txt"
Just some text.
${fence}
`,
  },
];

/** Fence options: what each does, how they combine, and what happens to ones the format doesn't know. */
export default function FenceOptionsPage() {
  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        A code fence in a body can take options after its language, written like HTML attributes:{" "}
        <InlineCode>title</InlineCode>, <InlineCode>nolines</InlineCode>, <InlineCode>noheader</InlineCode> and{" "}
        <InlineCode>fit</InlineCode>. The renderer reads them in{" "}
        <InlineCode>src/components/markdown/fence-options.ts</InlineCode> and passes them to the code block.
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
