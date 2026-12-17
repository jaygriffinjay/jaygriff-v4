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
    title: "highlight",
    check:
      "Lines 3 and 5 to 6 marked for emphasis: a faint blue tint across the whole row, and a blue bar down its left edge. The other lines stay as they are.",
    md: `
${fence}ts title="src/server.ts" highlight="3,5-6"
import { handler } from "./handler";

const port = Number(process.env.PORT ?? 3000);

export const server = Bun.serve({ port, fetch: handler });
console.log(\`Listening on \${port}\`);
${fence}
`,
  },
  {
    title: "start",
    check: "An excerpt from further down a file: its lines are numbered from 40, as they are in the file.",
    md: `
${fence}ts title="src/server.ts" start="40"
export function stop() {
  server.stop();
}
${fence}
`,
  },
  {
    title: "start past four digits",
    check:
      "Numbered from 9998 to 10002, plain and as a diff: the gutter widens for the longest number, keeping a little space between it and the block's left edge, and the code moves over with it. A block with numbers of three digits or fewer is as before.",
    md: `
${fence}ts start="9998" highlight="10000"
// line 9998
// line 9999
// line 10000, highlighted
// line 10001
// line 10002
${fence}

${fence}ts start="9998" diff
 // line 9998
-// removed, so not numbered
+// line 9999, added
 // line 10000
 // line 10001
 // line 10002
${fence}
`,
  },
  {
    title: "start and highlight together",
    check: "highlight counts by the numbers shown, so with start=\"40\", highlight=\"41\" marks the second line.",
    md: `
${fence}ts start="40" highlight="41"
export function stop() {
  server.stop();
}
${fence}
`,
  },
  {
    title: "diff",
    check:
      "Written as git prints a diff, with +, - or a space starting each line. The markers come off and the code is highlighted as TypeScript; added lines are green with a + after their number, the removed line red with a − and no number, since it isn't in the new version. Copy copies the new version only.",
    md: `
${fence}ts title="src/server.ts" diff
 import { handler } from "./handler";

-export const server = Bun.serve({ port: 3000, fetch: handler });
+const port = Number(process.env.PORT ?? 3000);
+export const server = Bun.serve({ port, fetch: handler });
${fence}
`,
  },
  {
    title: "diff with nolines",
    check: "No line numbers, but the gutter keeps its + and − markers, since the colours shouldn't be the only cue.",
    md: `
${fence}ts diff nolines
 const a = 1;
-const b = 2;
+const b = 3;
${fence}
`,
  },
  {
    title: "diff, start and highlight together",
    check:
      "Numbered from 10, the removed line skipped: the unchanged line is 10, the added ones 11 and 12. highlight=\"10\" tints the unchanged line blue.",
    md: `
${fence}ts diff start="10" highlight="10"
 const a = 1;
-const b = 2;
+const b = 3;
+const c = 4;
${fence}
`,
  },
  {
    title: "Each file its own, in a code-block",
    check: "In a code-block, highlight, diff and start belong to each fence, as the file's own: the first tab highlights a line, the second is a diff.",
    md: `
<code-block>

${fence}ts title="before.ts" highlight="2"
const a = 1;
const b = 2;
${fence}

${fence}ts title="change.ts" diff
 const a = 1;
-const b = 2;
+const b = 3;
${fence}

</code-block>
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
      "lines and copy aren't options: they're dropped, and the block looks like a plain fence with its title. goatboat's check rejects them.",
    md: `
${fence}ts title="a.ts" lines="1-2" copy
const a = 1;
const b = 2;
${fence}
`,
  },
  {
    title: "A title never closed",
    check:
      "A title whose quote never closes doesn't take the rest of the line: there's no title, and the nolines after it still works. goatboat's check rejects this one too.",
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
