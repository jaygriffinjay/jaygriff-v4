import type { Link, Paragraph, Parent, Root } from "mdast";
import type { VFile } from "vfile";

/**
 * The link a paragraph holds alone, if it's a bare URL: written plain (GFM's autolink) or in angle brackets, never as
 * [text](url), even when its text is the URL. The tree has all three as links, so the source tells them apart. Only a
 * full URL counts: GFM links www.… too, but an embed needs its https://.
 */
function bareLink(paragraph: Paragraph, source: string): Link | undefined {
  const kids = paragraph.children.filter((kid) => !(kid.type === "text" && !kid.value.trim()));
  const [link] = kids;
  if (kids.length !== 1 || link.type !== "link") return;
  const start = link.position?.start.offset;
  if (start === undefined) return;
  return /^<?https?:\/\//.test(source.slice(start)) ? link : undefined;
}

/** Marks the bare links among a parent's own paragraphs. */
function mark(parent: Parent, source: string) {
  for (const node of parent.children) {
    if (node.type !== "paragraph") continue;
    const link = bareLink(node, source);
    if (link) link.data = { ...link.data, hProperties: { ...link.data?.hProperties, dataEmbed: "" } };
  }
}

/**
 * remark plugin: a bare URL alone in its paragraph is marked to be embedded (`data-embed` on its link), and the
 * renderer chooses how by the URL. Only where an embed makes sense: at the top level, which takes in what a body's HTML
 * wraps, like a figure (markdown keeps the HTML's tags as flat pieces beside the paragraphs), and directly in a callout
 * written in GitHub's alert syntax, so it runs after alerts.ts. A URL alone in a list item or a quote stays a link, so a
 * list of links never turns into a stack of embeds.
 */
export function remarkEmbeds() {
  return (tree: Root, file: VFile) => {
    const source = String(file.value);
    mark(tree, source);
    for (const node of tree.children) {
      if (node.type === "blockquote" && node.data?.hName === "aside") mark(node, source);
    }
  };
}
