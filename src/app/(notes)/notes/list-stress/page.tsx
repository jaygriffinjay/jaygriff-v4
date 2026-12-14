// goatboat: a5513d67-acef-478b-a146-0225677771fa
import { Fragment } from "react";
import { InlineCode, Paragraph, H2 } from "@/components/typography";
import { MarkdownRenderer } from "@/components/markdown/MarkdownRenderer";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";

const fence = "```";

const cases: { title: string; check: string; md: string }[] = [
  {
    title: "Tight and loose",
    check:
      "The same items twice: tight (no blank lines, text sits straight in the item) and loose (blank lines, each item's text is a paragraph). Both should look like lists, the loose one only a little airier.",
    md: `
- First item
- Second item
- Third item

Then loose:

- First item

- Second item

- Third item
`,
  },
  {
    title: "Code block in a tight item",
    check: "The case that was broken: a step's text, then its code. Room above and below the block, none missing.",
    md: `
1. Install it:
   ${fence}bash
   npm install goatboat
   ${fence}
2. Then the next step, right after the block.
3. And one more.
`,
  },
  {
    title: "Code block in a loose item",
    check: "The same, with blank lines, so the text is a paragraph. Should match the tight one, not double up.",
    md: `
1. Install it:

   ${fence}bash
   npm install goatboat
   ${fence}

2. Then the next step, right after the block.

3. And one more.
`,
  },
  {
    title: "Code block first, last and alone",
    check: "A block as an item's first thing (does the number line up with it?), as the last item, and as an item's only content.",
    md: `
1. ${fence}ts
   const first = true;
   ${fence}
   Text after the block.
2. Text, then the block ends the list:
   ${fence}ts
   export const last = 1;
   ${fence}
`,
  },
  {
    title: "Multi-line and wide code",
    check: "A taller block, and one wider than the column. The wide one scrolls sideways inside the item, never past the page.",
    md: `
- A function:
  ${fence}tsx
  export function Counter({ start = 0 }: { start?: number }) {
    const [count, setCount] = useState(start);
    return <button onClick={() => setCount((c) => c + 1)}>{count}</button>;
  }
  ${fence}
- A long command:
  ${fence}bash
  npx create-next-app@latest my-app --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
  ${fence}
`,
  },
  {
    title: "Several paragraphs in one item",
    check: "Paragraphs inside an item should be spaced apart, and the next item should still read as a new item.",
    md: `
1. The first paragraph of a long step, which runs on for a while so that it wraps onto a second line at most widths.

   A second paragraph in the same step. It should have room above it.

2. The next step.
`,
  },
  {
    title: "Nesting",
    check: "Bullets inside numbers, numbers inside bullets, three deep. Indents should step evenly and markers change per level.",
    md: `
1. Top level
   - Bulleted child
     1. Numbered grandchild
     2. Another grandchild
   - Second child
2. Back at the top
- Bullet top
  1. Numbered child
     - Bulleted grandchild
`,
  },
  {
    title: "Nested list after a code block",
    check: "Code, then a nested list in the same item. The nested list shouldn't touch the block.",
    md: `
1. Config:
   ${fence}json
   { "name": "phosphene" }
   ${fence}
   - with a note under it
   - and another
2. Next
`,
  },
  {
    title: "Blockquote",
    check: "A quote inside an item: its bar and indent should sit inside the item's text, with room around it.",
    md: `
- Someone said:
  > Make it work, make it right, make it fast.
- Next item.
`,
  },
  {
    title: "Table",
    check: "A table inside an item: spaced from the text, scrolls sideways if wide, doesn't push the page.",
    md: `
1. The options:

   | Option | Default | Notes |
   | --- | --- | --- |
   | wrap | off | Remembered per window |
   | size | 14 | 10 to 24 |

2. Next item.
`,
  },
  {
    title: "Heading and rule",
    check: "Unusual, but valid markdown: a heading and a horizontal rule inside items.",
    md: `
- ### A heading in an item
  Text under it.
- Before a rule

  ---

  After the rule.
`,
  },
  {
    title: "Task list",
    check: "Checkboxes in place of bullets, a finished one struck through, a nested task, and code inside a task.",
    md: `
- [x] Finished task
- [ ] Open task with \`inline code\`
  - [ ] Nested task
- [ ] Task with a block:
  ${fence}bash
  npm run build
  ${fence}
`,
  },
  {
    title: "Numbers",
    check: "A list starting at 7 and running into double figures: the numbers should line up and not be clipped.",
    md: `
7. Seven
8. Eight
9. Nine
10. Ten
11. Eleven
12. Twelve
`,
  },
  {
    title: "Long unbreakable content",
    check: "URLs, paths and inline code with no spaces should wrap inside the item, never overflow the page.",
    md: `
- https://goatboat-henna.vercel.app/api/notes/jaygriff-v4?include=description,intro,tags,toc,excerpt&status=published
- \`src/app/(notes)/notes/components/library/library-client.module.css\`
- \`useJumpAfterCloseWithReducedMotionFallbackAndScrollRestoration\`
`,
  },
  {
    title: "Inline formatting",
    check: "Bold, italic, links, strikethrough and code mixed in items, including a link wrapping only code.",
    md: `
- **Bold**, *italic*, ~~struck~~ and \`code\` in one item.
- A [link](/notes) and a link of only code: [\`/notes\`](/notes).
- A very long item that wraps, with **bold running across the line break** so its weight shows on both lines.
`,
  },
];

/** Markdown lists with everything that can go inside them, to catch layout bugs in ol and ul. */
export default function ListStressPage() {
  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        Every list here is real markdown run through the same renderer as notes and posts, so it's what a page would
        actually show. Each one says what to look for. Narrow the window too. Lists are <InlineCode>List</InlineCode> and{" "}
        <InlineCode>ListItem</InlineCode> from the typography components.
      </Paragraph>

      {cases.map(({ title, check, md }) => (
        <Fragment key={title}>
          <H2>{title}</H2>
          <Paragraph>{check}</Paragraph>
          <MarkdownRenderer source={md} />
        </Fragment>
      ))}
    </PageLayout>
  );
}
