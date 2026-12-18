import NextLink from "next/link";
import { Children, isValidElement } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import type { Element, ElementContent } from "hast";
import { CodeBlock } from "@/components/code-block/CodeBlock";
import { Callout } from "@/components/site/callout";
import { ContentImage, type ImageAlign } from "@/components/site/content-image";
import { Embed } from "@/components/site/embed";
import { Figure } from "@/components/site/figure";
import { type GalleryItem, MediaGallery } from "@/components/site/media-gallery";
import { VideoPlayer } from "@/components/site/video-player";
import { H2, H3, H4, H5, H6, List } from "@/components/typography";
import {
  type CellAlign,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { BodyImages } from "@/lib/goatboat";
import { slugifyHeading } from "@/lib/slugify-heading";
import { remarkAlerts } from "./alerts";
import { bodyFormat } from "./allowlist";
import { remarkEmbeds } from "./embeds";
import { remarkFenceOptions } from "./fence-options";
import { rehypeMediaLinks } from "./media-links";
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

/** A cell's alignment from its style, if it's one a table cell takes. */
const cellAlign = (value: unknown): CellAlign | undefined =>
  value === "left" || value === "center" || value === "right" ? value : undefined;

/**
 * A code fence, as the HTML tree has it (a pre holding a code), read back into its code, language and options
 * (fence-options.ts). A boolean option is on when its attribute is there at all. None for a pre that isn't a fence.
 */
function readFence(pre: Element) {
  const code = pre.children.find((kid): kid is Element => kid.type === "element" && kid.tagName === "code");
  if (pre.tagName !== "pre" || !code) return undefined;
  const { className, dataTitle, dataNolines, dataNoheader, dataFit, dataHighlight, dataDiff, dataStart } = code.properties;
  const start = Number(dataStart);
  return {
    code: textOf(code).replace(/\n$/, ""),
    language: ((className as string[] | undefined) ?? [])
      .find((c) => c.startsWith("language-"))
      ?.slice("language-".length),
    title: typeof dataTitle === "string" && dataTitle ? dataTitle : undefined,
    nolines: dataNolines !== undefined,
    noheader: dataNoheader !== undefined,
    fit: dataFit !== undefined,
    // the lines to mark ("3-5,8"), whether it's a diff, and the first line's number: options of the file itself, so a
    // fence keeps them inside a code-block too
    highlight: typeof dataHighlight === "string" && dataHighlight ? dataHighlight : undefined,
    diff: dataDiff !== undefined,
    start: Number.isInteger(start) && start > 0 ? start : undefined,
  };
}

/**
 * A gallery's items, read from its tree in order: each image (markdown's, alone in its paragraph or several in one,
 * an <img>, or a bare link to a library image, which media-links.ts has made one) with its title as the caption, a titled image as unwrapping made it (a figure holding it and its
 * caption), and each <video>, with its size and still frame from the library. Anything else in it is left out, as
 * goatboat's check says.
 */
function galleryItems(node: Element, images: BodyImages): GalleryItem[] {
  const text = (value: unknown) => (typeof value === "string" && value ? value : undefined);
  return node.children.flatMap((kid): GalleryItem[] => {
    if (kid.type !== "element") return [];
    const { tagName, properties } = kid;
    if (tagName === "p") return galleryItems(kid, images);
    if (tagName === "figure") {
      const [item] = galleryItems(kid, images);
      const caption = kid.children.find((c): c is Element => c.type === "element" && c.tagName === "figcaption");
      return item ? [{ ...item, caption: caption ? textOf(caption) : item.caption }] : [];
    }
    const src = text(properties.src);
    if (!src || (tagName !== "img" && tagName !== "video")) return [];
    const file = images[src];
    const size = { width: file?.width ?? undefined, height: file?.height ?? undefined };
    return tagName === "img"
      ? [{ kind: "image", src, alt: text(properties.alt) ?? file?.alt ?? "", caption: text(properties.title), ...size }]
      : [{ kind: "video", src, alt: file?.alt ?? "", poster: text(properties.poster) ?? file?.poster ?? undefined, ...size }];
  });
}

// remark-gfm marks task lists and items with these classes
const isTaskList = (className: string | undefined) => className?.includes("contains-task-list");
const isTaskItem = (className: string | undefined) => className?.includes("task-list-item");

// A nested list is sent to the item as a ul or ol element carrying its hast node
const isNestedList = (child: React.ReactNode) =>
  isValidElement<{ node?: Element }>(child) && ["ul", "ol"].includes(child.props.node?.tagName ?? "");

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
    // p, strong, em, blockquote and inline code aren't mapped, and plain lists render bare below: inside page content
    // (PageBody's data-content), they get the same styles from content.css that their typography components would
    // A plain list renders bare, styled by content.css like any list in page content. A task list keeps List: GFM
    // gives it a class (contains-task-list), and a classed list gets no list styles in content, so it asks for them
    // with List's data-prose, and its own class swaps the bullets for checkboxes
    ul: ({ className, children }) =>
      isTaskList(className) ? <List className={styles.taskList}>{children}</List> : <ul>{children}</ul>,
    // `start` keeps a list's own first number: "7. Seven" counts from 7
    ol: ({ className, start, children }) =>
      isTaskList(className) ? (
        <List ordered start={start} className={styles.taskList}>
          {children}
        </List>
      ) : (
        <ol start={start}>{children}</ol>
      ),
    // A footnote is an item with an id, which its reference links to
    li: ({ className, id, children }) => {
      if (!isTaskItem(className)) return <li id={id}>{children}</li>;
      // The item's own text goes in a wrapper so a finished item's strikethrough stops short of its nested list
      const kids = Children.toArray(children);
      return (
        <li className={styles.task}>
          <div className={styles.taskText}>{kids.filter((kid) => !isNestedList(kid))}</div>
          {kids.filter(isNestedList)}
        </li>
      );
    },
    input: ({ checked, disabled }) => <input type="checkbox" checked={checked} disabled={disabled} className={styles.checkbox} />,
    pre: ({ node }) => {
      const fence = node && readFence(node);
      if (!fence) return null;
      return (
        <CodeBlock
          code={fence.code}
          language={fence.language}
          filename={fence.title}
          lineNumbers={!fence.nolines}
          header={!fence.noheader}
          fit={fence.fit}
          highlight={fence.highlight}
          diff={fence.diff}
          start={fence.start}
        />
      );
    },
    // Several fences in one block, each a file: its title is the file's path (an untitled one is named by its
    // language), and its highlight, diff and start are its own; the block's options (nolines, noheader, fit) apply to
    // all of them, and a fence's own copies of those don't. Anything in it that
    // isn't a fence is left out, as an unknown fence option is (goatboat's check rejects both). One holding no fence at
    // all, which is what missing blank lines leave (its fences still raw text), shows its contents as they are, as an
    // unknown element would
    "code-block": ({ node, children }) => {
      const fences = (node?.children ?? []).flatMap((kid) => {
        const fence = kid.type === "element" ? readFence(kid) : undefined;
        return fence ? [fence] : [];
      });
      if (!fences.length) return <>{children}</>;
      const { nolines, noheader, fit } = node?.properties ?? {};
      return (
        <CodeBlock
          files={fences.map((fence, i) => ({
            id: String(i),
            path: fence.title,
            language: fence.language,
            content: fence.code,
            highlight: fence.highlight,
            diff: fence.diff,
            start: fence.start,
          }))}
          lineNumbers={nolines === undefined}
          header={noheader === undefined}
          fit={fit !== undefined}
        />
      );
    },
    // `attributes` is whatever else the allowlist kept on the link: a footnote reference's id, aria-describedby and
    // data-footnote-ref, a link back's aria-label and data-footnote-backref. Passed on, so a reference and its note can
    // reach each other and a screen reader hears "Back to reference 1", not "↩". GFM's class gives way to the site's
    a: ({ node, href = "", children, ...attributes }) => {
      // A link the allowlist took the target from (a javascript: one, say) is just its text, not a link to this page
      if (!href) return <>{children}</>;
      // A bare URL alone in its paragraph (embeds.ts marks it, and unwrapping takes its paragraph off): embedded by
      // what it names, or else the link back in its paragraph (a bare URL has no attributes but its href to pass on)
      if (node?.properties.dataEmbed !== undefined) {
        return (
          <Embed
            href={href}
            fallback={
              <p>
                <a href={href} className={styles.link}>
                  {children}
                </a>
              </p>
            }
          />
        );
      }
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
    // A figure's title attribute is Figure's title, a short name above whatever the figure holds (an image, a video,
    // code, a table), as a TSX page passes it; its figcaption, which can hold markdown, is the caption under it. The
    // title isn't written to the page as an attribute, so it shows no tooltip
    figure: ({ node, children }) => {
      const kids = Children.toArray(children).filter((kid) => !(typeof kid === "string" && !kid.trim()));
      const caption = kids.find(
        (kid): kid is React.ReactElement<{ children?: React.ReactNode }> => isValidElement(kid) && kid.type === "figcaption",
      );
      const title = node?.properties.title;
      return (
        <Figure title={typeof title === "string" && title ? title : undefined} caption={caption?.props.children}>
          {kids.filter((kid) => kid !== caption)}
        </Figure>
      );
    },
    // A library file comes with its size, so it holds its shape before it loads, and its still frame, used unless the
    // body gives a poster of its own. `align` places a narrower one, as for an image
    video: ({ src, poster, controls, autoPlay, loop, muted, node }) => {
      if (typeof src !== "string") return null;
      const file = images[src];
      return (
        <VideoPlayer
          src={src}
          poster={typeof poster === "string" ? poster : (file?.poster ?? undefined)}
          width={file?.width ?? undefined}
          height={file?.height ?? undefined}
          label={file?.alt ?? undefined}
          controls={controls}
          autoPlay={autoPlay}
          loop={loop}
          muted={muted}
          align={node?.properties.align as ImageAlign | undefined}
        />
      );
    },
    // A callout, written as an aside or as GitHub's alert syntax (alerts.ts turns that into the same aside): its kind,
    // and a title in place of the kind's name
    aside: ({ node, children }) => {
      const { dataKind, title } = node?.properties ?? {};
      return (
        <Callout kind={typeof dataKind === "string" ? dataKind : undefined} title={typeof title === "string" && title ? title : undefined}>
          {children}
        </Callout>
      );
    },
    // Images and videos as a gallery that opens in a lightbox: a mosaic, or with `slides` one at a time. The body
    // only lists them; how they're laid out is MediaGallery's. One with nothing in it isn't drawn
    "media-gallery": ({ node }) => {
      const items = node ? galleryItems(node, images) : [];
      return items.length ? <MediaGallery items={items} slides={node?.properties.slides !== undefined} /> : null;
    },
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
    // style.textAlign; it becomes the cells' own align prop, as a TSX table sets it
    th: ({ style, children }) => <TableHead align={cellAlign(style?.textAlign)}>{children}</TableHead>,
    td: ({ style, children }) => (
      <TableCell align={cellAlign(style?.textAlign)} className={styles.cell}>
        {children}
      </TableCell>
    ),
    hr: () => <hr className={styles.rule} />,
    // A library file is drawn at its real size, which goatboat sends with the body, so the text doesn't jump when it
    // loads; any other at the column's width. HTML's <img align> sets where a narrower one sits (the allowlist keeps
    // only left, center and right)
    img: ({ src, alt, node }) => {
      if (typeof src !== "string") return null;
      const file = images[src];
      // <img width> draws it narrower than its own size (the allowlist keeps only a whole number of pixels)
      const shown = Number(node?.properties.width);
      return (
        <ContentImage
          src={src}
          alt={alt || file?.alt || ""}
          width={file?.width ?? undefined}
          height={file?.height ?? undefined}
          shown={Number.isInteger(shown) && shown > 0 ? shown : undefined}
          align={node?.properties.align as ImageAlign | undefined}
        />
      );
    },
  };
}

/**
 * Renders a markdown body with the site's own components, as direct children of the page's PageBody. A code fence's
 * options (```ts title="a.ts" nolines) are read into its code block (fence-options.ts). HTML in the
 * source is parsed into real elements (rehype-raw), then cut down to the body format goatboat owns (rehype-sanitize
 * with the schema allowlist.ts builds from it), so only the elements and attributes the format names ever reach the
 * page. `images` is the page's body images from goatboat, by url.
 */
export async function MarkdownRenderer({ source, images = {} }: { source: string; images?: BodyImages }) {
  const { schema, fenceOptions, calloutKinds } = await bodyFormat();
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, [remarkFenceOptions, fenceOptions], [remarkAlerts, calloutKinds], remarkEmbeds]}
      rehypePlugins={[rehypeRaw, [rehypeSanitize, schema], [rehypeMediaLinks, images], rehypeUnwrap]}
      components={createComponents(images)}
    >
      {source}
    </ReactMarkdown>
  );
}
