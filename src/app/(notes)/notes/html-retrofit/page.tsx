// goatboat: a208ff65-8724-44c3-b7a8-2b6238d922d1
import { CodeBlock } from "@/components/code-block/CodeBlock";
import {
  Blockquote,
  Bold,
  CapsLabel,
  H2,
  H3,
  Highlight,
  InlineCode,
  Italic,
  Lead,
  List,
  ListItem,
  Muted,
  Paragraph,
  Small,
  Strikethrough,
  Underline,
} from "@/components/typography";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { cn } from "@/lib/utils";
import styles from "./page.module.css";

// From a constant, so the samples' headings stay out of the page's contents list
const HEADING = "A section heading";

/** The sample as the site writes it now, with the typography components */
function WithComponents() {
  return (
    <div className={styles.sample}>
      <CapsLabel>Caps label</CapsLabel>
      <H3>{HEADING}</H3>
      <Lead>A lead paragraph: muted, at body size, as under a title.</Lead>
      <Paragraph>
        Body text with <Bold>bold</Bold>, <Italic>italic</Italic>, <Underline>underline</Underline>,{" "}
        <Strikethrough>struck</Strikethrough>, <Highlight>a highlight</Highlight> and <InlineCode>inline code</InlineCode>
        . <Small>And some small print.</Small>
      </Paragraph>
      <Blockquote>A quotation, with a blue rule down its left.</Blockquote>
      <List>
        <ListItem>A bulleted item</ListItem>
        <ListItem>
          Another, with <Bold>bold</Bold> in it
        </ListItem>
      </List>
      <List ordered>
        <ListItem>A numbered item</ListItem>
        <ListItem>The second</ListItem>
      </List>
      <Muted>A muted line, small, as a summary in a list.</Muted>
    </div>
  );
}

/** The same sample from bare elements, styled by element rules */
function WithElements() {
  return (
    <div className={cn(styles.sample, styles.retrofit)}>
      <span data-variant="caps-label">Caps label</span>
      <h3>{HEADING}</h3>
      <p data-variant="lead">A lead paragraph: muted, at body size, as under a title.</p>
      <p>
        Body text with <strong>bold</strong>, <em>italic</em>, <u>underline</u>, <s>struck</s>,{" "}
        <mark>a highlight</mark> and <code>inline code</code>. <small>And some small print.</small>
      </p>
      <blockquote>A quotation, with a blue rule down its left.</blockquote>
      <ul>
        <li>A bulleted item</li>
        <li>
          Another, with <strong>bold</strong> in it
        </li>
      </ul>
      <ol>
        <li>A numbered item</li>
        <li>The second</li>
      </ol>
      <p data-variant="muted">A muted line, small, as a summary in a list.</p>
    </div>
  );
}

const COMPONENTS_TSX = `import {
  Blockquote, Bold, CapsLabel, H3, Highlight, InlineCode, Italic,
  Lead, List, ListItem, Muted, Paragraph, Small, Strikethrough, Underline,
} from "@/components/typography";

export function Sample() {
  return (
    <>
      <CapsLabel>Caps label</CapsLabel>
      <H3>A section heading</H3>
      <Lead>A lead paragraph: muted, at body size, as under a title.</Lead>
      <Paragraph>
        Body text with <Bold>bold</Bold>, <Italic>italic</Italic>, <Underline>underline</Underline>,{" "}
        <Strikethrough>struck</Strikethrough>, <Highlight>a highlight</Highlight> and{" "}
        <InlineCode>inline code</InlineCode>. <Small>And some small print.</Small>
      </Paragraph>
      <Blockquote>A quotation, with a blue rule down its left.</Blockquote>
      <List>
        <ListItem>A bulleted item</ListItem>
        <ListItem>Another, with <Bold>bold</Bold> in it</ListItem>
      </List>
      <List ordered>
        <ListItem>A numbered item</ListItem>
        <ListItem>The second</ListItem>
      </List>
      <Muted>A muted line, small, as a summary in a list.</Muted>
    </>
  );
}
`;

const ELEMENTS_TSX = `// nothing to import: the elements are styled wherever they appear

export function Sample() {
  return (
    <>
      <span data-variant="caps-label">Caps label</span>
      <h3 id="a-section-heading">A section heading</h3>
      <p data-variant="lead">A lead paragraph: muted, at body size, as under a title.</p>
      <p>
        Body text with <strong>bold</strong>, <em>italic</em>, <u>underline</u>, <s>struck</s>,{" "}
        <mark>a highlight</mark> and <code>inline code</code>. <small>And some small print.</small>
      </p>
      <blockquote>A quotation, with a blue rule down its left.</blockquote>
      <ul>
        <li>A bulleted item</li>
        <li>Another, with <strong>bold</strong> in it</li>
      </ul>
      <ol>
        <li>A numbered item</li>
        <li>The second</li>
      </ol>
      <p data-variant="muted">A muted line, small, as a summary in a list.</p>
    </>
  );
}
`;

const ELEMENTS_MD = `<span data-variant="caps-label">Caps label</span>

### A section heading

<p data-variant="lead">A lead paragraph: muted, at body size, as under a title.</p>

Body text with **bold**, *italic*, <u>underline</u>, ~~struck~~, <mark>a highlight</mark>
and \`inline code\`. <small>And some small print.</small>

> A quotation, with a blue rule down its left.

- A bulleted item
- Another, with **bold** in it

1. A numbered item
2. The second

<p data-variant="muted">A muted line, small, as a summary in a list.</p>
`;

const NOW_TSX = `// typography.tsx (abridged): one component per element, each adding one class
import { cn } from "@/lib/utils";
import styles from "./typography.module.css";

export function Paragraph({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn(styles.paragraph, className)} {...props} />;
}

export function Bold({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  return <strong className={cn(styles.bold, className)} {...props} />;
}

export function Italic({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  return <em className={cn(styles.italic, className)} {...props} />;
}

export function Highlight({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
  return <mark className={cn(styles.highlight, className)} {...props} />;
}

// …and Title, H1–H6, Lead, Muted, CapsLabel, Small, Text, Blockquote, List, ListItem,
// Underline, Strikethrough and InlineCode: 116 lines in all
`;

const NOW_CSS = `/* typography.module.css (abridged): a class for each component, in the components layer
   so a page's module always overrides it */
@layer components {
  /* subsection heading */
  .h3 {
    @apply text-heading text-h3 font-semibold;
  }

  /* standard paragraph */
  .paragraph {
    @apply text-base leading-6;
  }

  /* muted paragraph at body size (Lead) */
  .lead {
    @apply text-muted-foreground text-base leading-6;
  }

  /* strong emphasis, a step brighter than body text */
  .bold {
    @apply text-heading font-[550];
  }

  /* marker highlight: a faint blue tint, square-edged */
  .highlight {
    @apply bg-primary/20 text-heading px-1;
    box-decoration-break: clone;
  }

  /* …one class each for the other components */
}
`;

const RETROFIT_CSS = `/* typography.css: how every text element looks, site-wide, organised as the module was.
   In the base layer, after Tailwind's reset, so any module's class overrides it */
@layer base {
  /* ─── Headings ─── */

  /* the page's own title; markdown's # is drawn as an h2, so this is the only h1 */
  h1 {
    @apply text-heading text-title font-bold tracking-tight;
  }

  /* section heading */
  h2 {
    @apply text-heading text-h2 font-bold tracking-tight;
  }

  /* subsection heading */
  h3 {
    @apply text-heading text-h3 font-semibold;
  }

  /* minor heading */
  h4 {
    @apply text-heading text-h4 font-semibold;
  }

  /* small heading */
  h5 {
    @apply text-heading text-base font-medium;
  }

  /* smallest heading */
  h6 {
    @apply text-heading text-sm font-medium;
  }

  /* ─── Body text ─── */

  /* standard paragraph */
  p {
    @apply leading-6;
  }

  /* muted paragraph at body size (was Lead) */
  p[data-variant="lead"] {
    @apply text-muted-foreground;
  }

  /* small muted paragraph (was Muted) */
  p[data-variant="muted"] {
    @apply text-muted-foreground text-sm;
  }

  /* small, bold, all-caps label (was CapsLabel) */
  [data-variant="caps-label"] {
    @apply font-structural text-heading block text-xs font-semibold tracking-widest uppercase;
  }

  /* fine print */
  small {
    @apply text-muted-foreground text-sm;
  }

  /* pulled-out quotation with a primary rule on the left */
  blockquote {
    @apply border-primary text-muted-foreground border-l-4 pl-4 italic;
  }

  /* ─── Inline ─── */

  /* strong emphasis, a step brighter than body text */
  strong,
  b {
    @apply text-heading font-[550];
  }

  /* light emphasis */
  em,
  i {
    @apply italic;
  }

  /* underline with a little room under the text */
  u {
    @apply underline underline-offset-2;
  }

  /* struck-out text: <s> from TSX and HTML, <del> from markdown's ~~ */
  s,
  del {
    @apply line-through;
  }

  /* marker highlight: a faint blue tint, square-edged, its side padding repeated on every line */
  mark {
    @apply bg-primary/20 text-heading px-1;
    box-decoration-break: clone;
  }

  /* inline code, not the code inside a code block */
  :not(pre) > code {
    @apply rounded-sm;
    color: var(--code);
    font-size: 0.9em;
    font-style: normal;
    background: oklch(1 0 0 / 7%);
    padding: 0.01em 0.15em;
    box-shadow: 0 1px 3px rgb(0 0 0 / 3%);
    box-decoration-break: clone;
    overflow-wrap: break-word;
  }
}
`;

const RETROFIT_PAGEBODY_CSS = `/* PageBody.module.css: lists only in a page's content. Nav menus and other lists elsewhere
   are lists too, and shouldn't get bullets */
.body {
  /* shared list spacing and indent */
  & :is(ul, ol) {
    @apply space-y-0.5 pl-6 leading-normal;
  }

  /* bulleted list */
  & ul {
    @apply list-disc;
  }

  /* numbered list */
  & ol {
    @apply list-decimal;
  }
}
`;

/** Each typography component, and what it becomes in the retrofit */
const MAPPING: { component: string; element: string; styledBy: string; note: string }[] = [
  { component: "Title", element: "h1", styledBy: "h1", note: "The only h1 on a page, as now." },
  { component: "H1", element: "h1", styledBy: "h1", note: "Goes: markdown's # already renders as an h2." },
  { component: "H2–H6", element: "h2–h6", styledBy: "h2 … h6", note: "Loses the automatic id. See below." },
  { component: "Paragraph", element: "p", styledBy: "p", note: "" },
  { component: "Lead", element: "p", styledBy: 'p[data-variant="lead"]', note: "A variant: no element of its own." },
  { component: "Muted", element: "p", styledBy: 'p[data-variant="muted"]', note: "A variant." },
  { component: "CapsLabel", element: "span", styledBy: '[data-variant="caps-label"]', note: "A variant." },
  { component: "Small", element: "small", styledBy: "small", note: "" },
  { component: "Blockquote", element: "blockquote", styledBy: "blockquote", note: "" },
  { component: "List", element: "ul, ol", styledBy: "ul, ol in PageBody", note: "Only in content, so menus keep no bullets." },
  { component: "ListItem", element: "li", styledBy: "", note: "Goes: it added nothing." },
  { component: "Bold", element: "strong", styledBy: "strong, b", note: "" },
  { component: "Italic", element: "em", styledBy: "em, i", note: "" },
  { component: "Underline", element: "u", styledBy: "u", note: "Was a span; now the real element." },
  { component: "Strikethrough", element: "s", styledBy: "s, del", note: "del is what markdown's ~~ makes." },
  { component: "Highlight", element: "mark", styledBy: "mark", note: "" },
  { component: "InlineCode", element: "code", styledBy: ":not(pre) > code", note: "Leaves code blocks alone." },
  { component: "Text", element: "span", styledBy: "", note: "Goes: it added nothing." },
];

/** HTML retrofit: a test page comparing the typography components with bare elements styled by element rules. */
export default function HtmlRetrofitPage() {
  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        What the site would look like if every typography component became the bare HTML element, styled by rules on
        the element instead of a class from a component. The sample is drawn twice, the same text each time: on the left
        with the components as they are now, on the right from bare elements. If the retrofit works, the two look the
        same.
      </Paragraph>

      <H2>Side by side</H2>
      <div className={styles.compare}>
        <div className={styles.column}>
          <span className={styles.columnName}>Components, as now</span>
          <WithComponents />
        </div>
        <div className={styles.column}>
          <span className={styles.columnName}>Bare HTML, the retrofit</span>
          <WithElements />
        </div>
      </div>

      <H2>The source</H2>
      <Paragraph>
        The same sample as each version would write it. The retrofit has nothing to import, and its markdown version
        is the same elements, so a page body and a code page style alike.
      </Paragraph>
      <CodeBlock
        files={[
          { path: "now/sample.tsx", content: COMPONENTS_TSX },
          { path: "retrofit/sample.tsx", content: ELEMENTS_TSX },
          { path: "retrofit/sample.md", content: ELEMENTS_MD },
        ]}
      />

      <H2>The CSS</H2>
      <Paragraph>
        Now, each style lives in a class that a component hands out. In the retrofit, the same styles sit on the
        elements themselves, in one commented file organised the same way. Lists move to{" "}
        <InlineCode>PageBody</InlineCode>, which already owns the spacing of a page's content.
      </Paragraph>
      <CodeBlock
        files={[
          { path: "now/typography.tsx", content: NOW_TSX },
          { path: "now/typography.module.css", content: NOW_CSS },
          { path: "retrofit/typography.css", content: RETROFIT_CSS },
          { path: "retrofit/PageBody.module.css", content: RETROFIT_PAGEBODY_CSS },
        ]}
      />

      <H2>Component by component</H2>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Component</TableHead>
            <TableHead>Element</TableHead>
            <TableHead>Styled by</TableHead>
            <TableHead>Note</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {MAPPING.map((row) => (
            <TableRow key={row.component}>
              <TableCell>
                <InlineCode>{row.component}</InlineCode>
              </TableCell>
              <TableCell>
                <InlineCode>{row.element}</InlineCode>
              </TableCell>
              <TableCell>{row.styledBy && <InlineCode>{row.styledBy}</InlineCode>}</TableCell>
              <TableCell>{row.note}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <H2>What changes</H2>
      <List>
        <ListItem>
          <Bold>Simpler.</Bold> The 116-line component file goes. The CSS stays one commented file, organised by
          headings, body text and inline, so the tidy overview the components gave moves into the stylesheet.
        </ListItem>
        <ListItem>
          <Bold>Everything gets the styles.</Bold> TSX, markdown, raw HTML inside markdown and another site's
          renderer all produce the same elements, so all of them look right with no component map to keep up.
        </ListItem>
        <ListItem>
          <Bold>Overrides still win.</Bold> The base layer is the lowest, so any class from a module beats an element
          rule, whatever the load order. That's what the components layer did, without the components.
        </ListItem>
        <ListItem>
          <Bold>Defaults reach everywhere.</Bold> Every bare <InlineCode>h3</InlineCode>,{" "}
          <InlineCode>p</InlineCode> or <InlineCode>strong</InlineCode> on the site picks these up, including ones
          inside cards and buttons that relied on Tailwind's reset. Lists would be the worst, which is why they
          stay scoped to <InlineCode>PageBody</InlineCode>. Switching needs a look over every page.
        </ListItem>
        <ListItem>
          <Bold>Heading ids need another source.</Bold> <InlineCode>H2</InlineCode>–<InlineCode>H6</InlineCode> make
          their id from their text. Markdown is fine, since the renderer adds ids itself. In TSX, a bare{" "}
          <InlineCode>h2</InlineCode> needs its <InlineCode>id</InlineCode> written out, and the routes sync, which
          finds a code page's contents by reading its <InlineCode>H2</InlineCode> components, would have to read{" "}
          <InlineCode>h2</InlineCode> too. Keeping the heading components is the other way out.
        </ListItem>
        <ListItem>
          <Bold>Variants lose type-checking.</Bold> <InlineCode>{'data-variant="lead"'}</InlineCode> needs no import,
          but TypeScript can't catch a typo in it the way it catches <InlineCode>{"<Laed>"}</InlineCode>.
        </ListItem>
        <ListItem>
          <Bold>House rules change.</Bold> "Use the typography system for text" becomes "write the element", in
          the instructions for this repo.
        </ListItem>
      </List>
    </PageLayout>
  );
}
