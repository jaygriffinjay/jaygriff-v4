import Image from "next/image";
import NextLink from "next/link";
import { Children, isValidElement } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import type { Element, ElementContent } from "hast";
import { CodeBlock } from "@/components/code-block/CodeBlock";
import {
  Blockquote,
  Bold,
  H2,
  H3,
  H4,
  H5,
  H6,
  InlineCode,
  Italic,
  List,
  ListItem,
  Paragraph,
} from "@/components/typography";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { BodyImages } from "@/lib/goatboat";
import { slugifyHeading } from "@/lib/slugify-heading";
import { contentSchema } from "./allowlist";
import { remarkFenceOptions } from "./fence-options";
import styles from "./MarkdownRenderer.module.css";

function textOf(node: Element | ElementContent | undefined): string {
  if (!node) return "";
  if (node.type === "text") return node.value;
  return "children" in node ? node.children.map(textOf).join("") : "";
}

// remark-gfm marks task lists and items with these classes
const isTaskList = (className: string | undefined) => className?.includes("contains-task-list");
const isTaskItem = (className: string | undefined) => className?.includes("task-list-item");

// A nested list is sent to the item as a ul or ol element carrying its hast node
const isNestedList = (child: React.ReactNode) =>
  isValidElement<{ node?: Element }>(child) && ["ul", "ol"].includes(child.props.node?.tagName ?? "");

// An article image is as wide as the column at most
const IMAGE_SIZES = "(min-width: 56rem) 42rem, calc(100vw - 2rem)";

function createComponents(images: BodyImages): Components {
  // Duplicate headings get -1, -2, … like goatboat's TOC
  const seen = new Map<string, number>();
  const headingId = (node: Element | undefined) => {
    const base = slugifyHeading(textOf(node));
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count ? `${base}-${count}` : base;
  };

  return {
    h1: ({ node, children }) => <H2 id={headingId(node)}>{children}</H2>,
    h2: ({ node, children }) => <H2 id={headingId(node)}>{children}</H2>,
    h3: ({ node, children }) => <H3 id={headingId(node)}>{children}</H3>,
    h4: ({ node, children }) => <H4 id={headingId(node)}>{children}</H4>,
    h5: ({ node, children }) => <H5 id={headingId(node)}>{children}</H5>,
    h6: ({ node, children }) => <H6 id={headingId(node)}>{children}</H6>,
    p: ({ children }) => <Paragraph>{children}</Paragraph>,
    ul: ({ className, children }) => <List className={isTaskList(className) ? styles.taskList : undefined}>{children}</List>,
    // `start` keeps a list's own first number: "7. Seven" counts from 7
    ol: ({ className, start, children }) => (
      <List ordered start={start} className={isTaskList(className) ? styles.taskList : undefined}>
        {children}
      </List>
    ),
    li: ({ className, children }) => {
      if (!isTaskItem(className)) return <ListItem>{children}</ListItem>;
      // The item's own text goes in a wrapper so a finished item's strikethrough stops short of its nested list
      const kids = Children.toArray(children);
      return (
        <ListItem className={styles.task}>
          <div className={styles.taskText}>{kids.filter((kid) => !isNestedList(kid))}</div>
          {kids.filter(isNestedList)}
        </ListItem>
      );
    },
    input: ({ checked, disabled }) => <input type="checkbox" checked={checked} disabled={disabled} className={styles.checkbox} />,
    strong: ({ children }) => <Bold>{children}</Bold>,
    em: ({ children }) => <Italic>{children}</Italic>,
    blockquote: ({ children }) => <Blockquote>{children}</Blockquote>,
    code: ({ children }) => <InlineCode>{children}</InlineCode>,
    pre: ({ node }) => {
      const code = node?.children[0];
      if (code?.type !== "element") return null;
      const { className, dataTitle, dataNolines, dataNoheader, dataFit } = code.properties;
      const language = ((className as string[] | undefined) ?? [])
        .find((c) => c.startsWith("language-"))
        ?.slice("language-".length);
      // the fence's options (fence-options.ts): a boolean one is on when its attribute is there at all
      return (
        <CodeBlock
          code={textOf(code).replace(/\n$/, "")}
          language={language}
          filename={typeof dataTitle === "string" && dataTitle ? dataTitle : undefined}
          lineNumbers={dataNolines === undefined}
          header={dataNoheader === undefined}
          fit={dataFit !== undefined}
        />
      );
    },
    a: ({ node, href = "", children }) => {
      // A link the allowlist took the target from (a javascript: one, say) is just its text, not a link to this page
      if (!href) return <>{children}</>;
      // A link that is only inline code looks like plain code, so it gets an underline; mixed text doesn't
      const only = node?.children.length === 1 ? node.children[0] : null;
      const codeOnly = only?.type === "element" && only.tagName === "code";
      return href.startsWith("/") || href.startsWith("#") ? (
        <NextLink href={href} className={styles.link} data-code-only={codeOnly || undefined}>
          {children}
        </NextLink>
      ) : (
        <a href={href} className={styles.link} data-code-only={codeOnly || undefined}>
          {children}
        </a>
      );
    },
    table: ({ children }) => <Table>{children}</Table>,
    thead: ({ children }) => <TableHeader>{children}</TableHeader>,
    tbody: ({ children }) => <TableBody>{children}</TableBody>,
    tr: ({ children }) => <TableRow>{children}</TableRow>,
    th: ({ children }) => <TableHead>{children}</TableHead>,
    td: ({ children }) => <TableCell className={styles.cell}>{children}</TableCell>,
    hr: () => <hr className={styles.rule} />,
    img: ({ src, alt }) => {
      if (typeof src !== "string") return null;
      // A library file is drawn at its real size, resized by Cloudflare, so the text doesn't jump when it loads
      const file = images[src];
      return file?.width && file.height ? (
        <Image
          src={src}
          alt={alt || file.alt || ""}
          width={file.width}
          height={file.height}
          sizes={IMAGE_SIZES}
          className={styles.image}
        />
      ) : (
        <img src={src} alt={alt ?? ""} className={styles.image} />
      );
    },
  };
}

/**
 * Renders a markdown body with the site's own components, as direct children of the page's PageBody. A code fence's
 * options (```ts title="a.ts" nolines) are read into its code block (fence-options.ts). HTML in the
 * source is parsed into real elements (rehype-raw), then cut down to the format's allowlist (rehype-sanitize with
 * `contentSchema`), so only the elements and attributes the format names ever reach the page. `images` is the page's
 * body images from goatboat, by url.
 */
export function MarkdownRenderer({ source, images = {} }: { source: string; images?: BodyImages }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkFenceOptions]}
      rehypePlugins={[rehypeRaw, [rehypeSanitize, contentSchema]]}
      components={createComponents(images)}
    >
      {source}
    </ReactMarkdown>
  );
}
