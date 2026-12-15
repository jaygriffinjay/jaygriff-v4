// goatboat: 3d27e657-5cce-4fd2-a85b-6cddd5e268dc
import { H2, H3, InlineCode, List, ListItem, Muted, Paragraph, Small } from "@/components/typography";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { PageTabs } from "@/components/site/page-tabs";
import { CodeBlock } from "@/components/code-block/CodeBlock";
import type { CodeFile } from "@/components/code-block/types";
import { cn } from "@/lib/utils";
import { testFontVariables } from "./fonts";
import { longLineSample, sampleProject, sampleSnippet } from "./sample-files";
import {
  deepNesting,
  hugeExplorer,
  longFileNames,
  longIdentifiers,
  longJson,
  longStrings,
  manyFiles as manyLongNamedFiles,
  manyLines,
  minified,
  oneLine,
  shellCommand,
  unicode,
  unknownLanguage,
} from "./stress-samples";
import styles from "./page.module.css";

const command = "npm run dev:local";
const shortSnippet = `const goat = "captain";\nconsole.log(goat);`;

// A line of code exactly `width` characters long, so a block's width is easy to read off
const lineOf = (width: number) => {
  const start = `const w${width} = "`;
  return start + "x".repeat(Math.max(0, width - start.length - 2)) + `";`;
};
const widths = [20, 40, 60, 80, 100, 140, 200];
const linesOf = (count: number) =>
  Array.from({ length: count }, (_, i) => `const line${i + 1} = ${i + 1};`).join("\n");
const heights = [1, 3, 10, 30];
const shortThenLong = `npm install\n${lineOf(120)}\nnpm run build`;

// Many files, one with a very long path, to check the explorer scrolls and the lightbox header keeps one width
const manyFiles: CodeFile[] = Array.from({ length: 30 }, (_, i) => ({
  id: `many-${i}`,
  path: i === 7 ? "src/components/a/very/deeply/nested/folder/structure/WithAnAbsurdlyLongComponentFileName.tsx" : `src/file-${i + 1}.ts`,
  content: `export const file${i + 1} = ${i + 1};\n`.repeat(i === 3 ? 40 : 3),
}));

const longIdentifier =
  "useAbstractSingletonProxyFactoryBeanNotificationPreferencesManagerWithRetryAndExponentialBackoff";
const longUrl =
  "https://example.com/api/v2/organizations/some-organization/workspaces/some-workspace/projects/some-project/environments/production/deployments?include=logs,metrics,traces&limit=1000";
const longPath =
  "src/components/really/deeply/nested/folder/structure/that/goes/on/forever/ComponentNumber12WithAVeryLongName.tsx";
const longHash = "sha512-AbCdEfGhIjKlMnOpQrStUvWxYz0123456789AbCdEfGhIjKlMnOpQrStUvWxYz0123456789==";

const fontSample = sampleProject[0].content;

const fontSizes = [
  { label: "12px", className: styles.size12 },
  { label: "13px", className: styles.size13 },
  { label: "14px", className: styles.size14 },
  { label: "15px (current)", className: styles.size15 },
  { label: "16px", className: styles.size16 },
];

const fonts = [
  { label: "JetBrains Mono (current)", className: styles.jetbrains },
  { label: "Geist Mono", className: styles.geist },
  { label: "Menlo (your VS Code; Mac only)", className: styles.menlo },
  { label: "SF Mono / system ui-monospace", className: styles.system },
  { label: "Fira Code", className: styles.fira },
  { label: "IBM Plex Mono", className: styles.plex },
  { label: "Source Code Pro", className: styles.source },
  { label: "Roboto Mono", className: styles.roboto },
  { label: "Inconsolata", className: styles.inconsolata },
  { label: "Ubuntu Mono", className: styles.ubuntu },
];

const basics = (
  <>
    <H2>Single snippet</H2>
    <CodeBlock code={sampleSnippet.content} language="typescript" />

    <H2>Single file with a path</H2>
    <CodeBlock files={[sampleSnippet]} />

    <H2>Multiple files (tabs on the page, explorer when expanded)</H2>
    <CodeBlock files={sampleProject} />

    <H2>Long line (try wrap)</H2>
    <CodeBlock files={[longLineSample]} />
  </>
);

const variants = (
  <>
    <H2>No header</H2>
    <Muted>
      No language bar. Expand, copy and wrap (when a line overflows) float in the top-right corner: on hover with a
      mouse, always on a touch screen.
    </Muted>
    <CodeBlock code={sampleSnippet.content} language="typescript" header={false} />

    <H2>No line numbers</H2>
    <Muted>The header stays; the gutter goes and the code gets ordinary left padding.</Muted>
    <CodeBlock code={sampleSnippet.content} language="typescript" lineNumbers={false} />

    <H2>No header, no line numbers</H2>
    <Muted>Just the code on its dark background.</Muted>
    <CodeBlock code={sampleSnippet.content} language="typescript" header={false} lineNumbers={false} />

    <H2>Fit to content</H2>
    <Muted>As wide as the longest line instead of the whole column, with the header and numbers.</Muted>
    <CodeBlock code={shortSnippet} language="typescript" fit />

    <H2>Fit, bare: a one-line command</H2>
    <Muted>Fit with no header and no numbers, the way a terminal command would sit in a note.</Muted>
    <CodeBlock code={command} language="bash" fit header={false} lineNumbers={false} />

    <H2>Fit, bare: a few short lines</H2>
    <CodeBlock code={shortSnippet} language="typescript" fit header={false} lineNumbers={false} />

    <H2>Fit with a line too long for the column</H2>
    <Muted>Should grow to the column's width and then scroll (or wrap) like any other block.</Muted>
    <CodeBlock files={[longLineSample]} fit />

    <H2>Fit, bare, long line</H2>
    <CodeBlock files={[longLineSample]} fit header={false} lineNumbers={false} />
  </>
);

const sizes = (
  <>
    <Muted>
      Blocks of set widths and lengths, to watch while resizing the window: where each fitted block stops growing,
      when the wrap button appears, and how the buttons sit over a scrolling line.
    </Muted>

    <H2>Many files, one with a very long path</H2>
    <Muted>
      On the page the file strip scrolls sideways. Expanded, the explorer scrolls past about half a screen, and in the
      lightbox the header keeps one width across files.
    </Muted>
    <CodeBlock files={manyFiles} />

    <H2>Widths, fitted, with header</H2>
    {widths.map((width) => (
      <CodeBlock key={width} code={lineOf(width)} language="typescript" fit />
    ))}

    <H2>Widths, fitted, bare</H2>
    {widths.map((width) => (
      <CodeBlock key={width} code={lineOf(width)} language="typescript" fit header={false} lineNumbers={false} />
    ))}

    <H2>Widths, full column</H2>
    {widths.map((width) => (
      <CodeBlock key={width} code={lineOf(width)} language="typescript" />
    ))}

    <H2>Lengths, fitted, bare</H2>
    {heights.map((count) => (
      <CodeBlock key={count} code={linesOf(count)} language="typescript" fit header={false} lineNumbers={false} />
    ))}

    <H2>Lengths, full column</H2>
    {heights.map((count) => (
      <CodeBlock key={count} code={linesOf(count)} language="typescript" />
    ))}

    <H2>Short first line, long middle line</H2>
    <Muted>
      The floating buttons sit over the first line, which here is short; the long line below it scrolls. On a touch
      screen, where the buttons always show, the code keeps room for them on its right.
    </Muted>
    <CodeBlock code={shortThenLong} language="bash" fit header={false} lineNumbers={false} />
    <CodeBlock code={shortThenLong} language="bash" header={false} />
  </>
);

const stress = (
  <>
    <Muted>Absurdly long identifiers, strings, paths and files in inline code and in code blocks.</Muted>

    <H2>Inline code</H2>

    <H3>Long identifier mid-sentence</H3>
    <Paragraph>
      Call <InlineCode>{longIdentifier}</InlineCode> once per render and pass the result down.
    </Paragraph>

    <H3>Long URL</H3>
    <Paragraph>
      The endpoint is <InlineCode>{longUrl}</InlineCode>, which returns paginated results.
    </Paragraph>

    <H3>Long path and hash</H3>
    <Paragraph>
      Open <InlineCode>{longPath}</InlineCode> and compare its integrity hash <InlineCode>{longHash}</InlineCode>{" "}
      against the lockfile.
    </Paragraph>

    <H3>Many short ones in a row</H3>
    <Paragraph>
      <InlineCode>a</InlineCode> <InlineCode>b</InlineCode> <InlineCode>useState</InlineCode>{" "}
      <InlineCode>useEffect</InlineCode> <InlineCode>useMemo</InlineCode> <InlineCode>useCallback</InlineCode>{" "}
      <InlineCode>useRef</InlineCode> <InlineCode>useContext</InlineCode> <InlineCode>useReducer</InlineCode>{" "}
      <InlineCode>useLayoutEffect</InlineCode> <InlineCode>useTransition</InlineCode>{" "}
      <InlineCode>useDeferredValue</InlineCode> <InlineCode>useId</InlineCode>{" "}
      <InlineCode>useSyncExternalStore</InlineCode> <InlineCode>useOptimistic</InlineCode>{" "}
      <InlineCode>useActionState</InlineCode>
    </Paragraph>

    <H3>Whitespace, symbols, and unicode</H3>
    <Paragraph>
      <InlineCode>{'<div className={cn("a", b && "c")} />'}</InlineCode>,{" "}
      <InlineCode>{"a   b    c     (multiple spaces)"}</InlineCode>, <InlineCode>こんにちは世界</InlineCode>,{" "}
      <InlineCode>👩‍💻🚀</InlineCode>, <InlineCode>{"=> !== ?? ||= &&= ..."}</InlineCode>
    </Paragraph>

    <H3>In a list</H3>
    <List>
      <ListItem>
        <InlineCode>{longIdentifier}</InlineCode>
      </ListItem>
      <ListItem>
        Set <InlineCode>{longUrl}</InlineCode> as the base URL.
      </ListItem>
    </List>

    <H3>
      In a heading: <InlineCode>{longIdentifier}</InlineCode>
    </H3>

    <H2>Code blocks</H2>

    <H3>Long identifiers and a long path</H3>
    <CodeBlock files={[longIdentifiers]} />

    <H3>Long strings (URL, base64, template)</H3>
    <CodeBlock files={[longStrings]} />

    <H3>Minified, one giant line</H3>
    <CodeBlock files={[minified]} />

    <H3>Deep nesting</H3>
    <CodeBlock files={[deepNesting]} />

    <H3>Unicode, emoji, tabs, trailing whitespace</H3>
    <CodeBlock files={[unicode]} />

    <H3>Long shell command</H3>
    <CodeBlock files={[shellCommand]} />

    <H3>Long JSON values</H3>
    <CodeBlock files={[longJson]} />

    <H3>Unknown language</H3>
    <CodeBlock files={[unknownLanguage]} />

    <H3>One character, no path</H3>
    <CodeBlock files={[oneLine]} />

    <H3>12 files with long names</H3>
    <CodeBlock files={manyLongNamedFiles} />

    <H3>60 files in the explorer</H3>
    <CodeBlock files={hugeExplorer} />

    <H3>Very long file names in the explorer</H3>
    <CodeBlock files={longFileNames} />

    <H3>1,200 lines (four-digit line numbers)</H3>
    <CodeBlock files={[manyLines]} />
  </>
);

const fontTests = (
  <>
    <Muted>The same snippet at different sizes and in different monospace fonts.</Muted>

    <H2>Sizes (JetBrains Mono)</H2>
    {fontSizes.map((size) => (
      <section key={size.label} className={cn(styles.sample, size.className)}>
        <Small className={styles.label}>{size.label}</Small>
        <CodeBlock code={fontSample} language="tsx" className={styles.block} />
      </section>
    ))}

    <H2>Fonts at 15px</H2>
    {fonts.map((font) => (
      <section key={font.label} className={cn(styles.sample, font.className)}>
        <Small className={styles.label}>{font.label}</Small>
        <CodeBlock code={fontSample} language="tsx" className={styles.block} />
      </section>
    ))}
  </>
);

/** The code block's development gallery: every layout, size and stress case, and the font and size candidates. */
export default function CodeBlocksPage() {
  return (
    // The contents list would list every heading in every tab, and a heading in a closed tab can't be scrolled to
    <PageLayout className={testFontVariables} hideToc>
      <PageHeader />
      <PageTabs
        listClassName={styles.tabList}
        tabClassName={styles.tab}
        tabs={[
          { id: "basics", label: "Basics", children: basics },
          { id: "variants", label: "Variants", children: variants },
          { id: "sizes", label: "Sizes", children: sizes },
          { id: "stress", label: "Stress", children: stress },
          { id: "fonts", label: "Fonts", children: fontTests },
        ]}
      />
    </PageLayout>
  );
}
