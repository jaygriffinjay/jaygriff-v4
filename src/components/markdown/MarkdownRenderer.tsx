import Image from "next/image";
import NextLink from "next/link";
import { Children, isValidElement } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import type { Element, ElementContent } from "hast";
import { CodeBlock } from "@/components/code-block/CodeBlock";
import { Figure } from "@/components/site/figure";
import { VideoPlayer } from "@/components/site/video-player";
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
import cloudflareImageLoader from "@/lib/cloudflare-image-loader";
import type { BodyImages } from "@/lib/goatboat";
import { slugifyHeading } from "@/lib/slugify-heading";
import { contentSchema } from "./allowlist";
import { remarkFenceOptions } from "./fence-options";
import { rehypeUnwrap } from "./unwrap";
import styles from "./MarkdownRenderer.module.css";

function textOf(node: Element | ElementContent | undefined): string {
  if (!node) return "";
  if (node.type === "text") return node.value;
  return "children" in node ? node.children.map(textOf).join("") : "";
}

/** A table's number of columns: the cells in its first row. */
function columnCount(table: Element): number | undefined {
  const isElement = (node: ElementContent): node is Element => node.type === "element";
  const firstRow = (node: Element): Element | undefined =>
    node.tagName === "tr" ? node : node.children.filter(isElement).map(firstRow).find(Boolean);
  const row = firstRow(table);
  return row?.children.filter((cell) => isElement(cell) && (cell.tagName === "th" || cell.tagName === "td")).length;
}

// remark-gfm marks task lists and items with these classes
const isTaskList = (className: string | undefined) => className?.includes("contains-task-list");
const isTaskItem = (className: string | undefined) => className?.includes("task-list-item");

// A nested list is sent to the item as a ul or ol element carrying its hast node
const isNestedList = (child: React.ReactNode) =>
  isValidElement<{ node?: Element }>(child) && ["ul", "ol"].includes(child.props.node?.tagName ?? "");

// An article image is as wide as the column at most
const IMAGE_SIZES = "(min-width: 56rem) 42rem, calc(100vw - 2rem)";
// The widths an image is offered at, as next/image would (next.config.ts's deviceSizes)
const IMAGE_WIDTHS = [640, 800, 1080, 1920];

/** A src and srcset at Cloudflare-resized widths, for a library image whose size isn't known; none for other hosts. */
function resized(src: string) {
  if (cloudflareImageLoader({ src, width: IMAGE_WIDTHS[0] }) === src) return {};
  return {
    src: cloudflareImageLoader({ src, width: 1080 }),
    srcSet: IMAGE_WIDTHS.map((width) => `${cloudflareImageLoader({ src, width })} ${width}w`).join(", "),
    sizes: IMAGE_SIZES,
  };
}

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
    // GFM's "Footnotes" heading over the notes is for screen readers only, and every reference points at its id
    // (aria-describedby), so it keeps both instead of becoming a section heading
    h2: ({ node, className, id, children }) =>
      className?.includes("sr-only") ? (
        <h2 id={id} className={styles.srOnly}>
          {children}
        </h2>
      ) : (
        <H2 id={headingId(node)}>{children}</H2>
      ),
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
    // A footnote is an item with an id, which its reference links to
    li: ({ className, id, children }) => {
      if (!isTaskItem(className)) return <ListItem id={id}>{children}</ListItem>;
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
    // `attributes` is whatever else the allowlist kept on the link: a footnote reference's id, aria-describedby and
    // data-footnote-ref, a link back's aria-label and data-footnote-backref. Passed on, so a reference and its note can
    // reach each other and a screen reader hears "Back to reference 1", not "↩". GFM's class gives way to the site's
    a: ({ node, href = "", children, ...attributes }) => {
      // A link the allowlist took the target from (a javascript: one, say) is just its text, not a link to this page
      if (!href) return <>{children}</>;
      // A link that is only inline code looks like plain code, so it gets an underline; mixed text doesn't
      const only = node?.children.length === 1 ? node.children[0] : null;
      const codeOnly = only?.type === "element" && only.tagName === "code";
      return href.startsWith("/") || href.startsWith("#") ? (
        <NextLink {...attributes} href={href} className={styles.link} data-code-only={codeOnly || undefined}>
          {children}
        </NextLink>
      ) : (
        <a {...attributes} href={href} className={styles.link} data-code-only={codeOnly || undefined}>
          {children}
        </a>
      );
    },
    // A figure's figcaption becomes Figure's title when it's written first, above whatever else the figure holds (an
    // image, a video, code, a table), and its caption when it's written anywhere after
    figure: ({ children }) => {
      const kids = Children.toArray(children).filter((kid) => !(typeof kid === "string" && !kid.trim()));
      const figcaption = kids.find(
        (kid): kid is React.ReactElement<{ children?: React.ReactNode }> => isValidElement(kid) && kid.type === "figcaption",
      );
      const text = figcaption?.props.children;
      const first = figcaption !== undefined && kids[0] === figcaption;
      return (
        <Figure title={first ? text : undefined} caption={first ? undefined : text}>
          {kids.filter((kid) => kid !== figcaption)}
        </Figure>
      );
    },
    video: ({ src, poster, controls, autoPlay, loop, muted }) =>
      typeof src === "string" ? (
        <VideoPlayer
          src={src}
          poster={typeof poster === "string" ? poster : undefined}
          controls={controls}
          autoPlay={autoPlay}
          loop={loop}
          muted={muted}
        />
      ) : null,
    // The only section the allowlist keeps is GFM's footnotes, at the end of the body
    section: ({ children }) => (
      <section data-footnotes="" className={styles.footnotes}>
        {children}
      </section>
    ),
    // sized on Table's curve by its number of columns, counted in its first row
    table: ({ node, children }) => <Table columns={node ? columnCount(node) : undefined}>{children}</Table>,
    thead: ({ children }) => <TableHeader>{children}</TableHeader>,
    tbody: ({ children }) => <TableBody>{children}</TableBody>,
    tr: ({ children }) => <TableRow>{children}</TableRow>,
    // A column's alignment, from GFM's :--: syntax, is `align` on each of its cells, which react-markdown hands over as
    // style.textAlign; it reaches the module as data-align, since the table's own text-left would beat a plain style
    th: ({ style, children }) => (
      <TableHead className={styles.headCell} data-align={style?.textAlign}>
        {children}
      </TableHead>
    ),
    td: ({ style, children }) => (
      <TableCell className={styles.cell} data-align={style?.textAlign}>
        {children}
      </TableCell>
    ),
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
        // Size unknown: drawn at its own size, so the text may move once it loads. A library file is still resized by
        // Cloudflare, the browser picking a width from the srcset; any other image is drawn as it is
        <img src={src} alt={alt ?? ""} {...resized(src)} className={styles.image} />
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
      rehypePlugins={[rehypeRaw, [rehypeSanitize, contentSchema], rehypeUnwrap]}
      components={createComponents(images)}
    >
      {source}
    </ReactMarkdown>
  );
}
