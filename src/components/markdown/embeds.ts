import type { Link, Paragraph, Parent, Root } from "mdast";
import type { VFile } from "vfile";

/**
 * The links a paragraph holds, if it holds nothing else and each is a bare URL: written plain (GFM's autolink) or in
 * angle brackets, never as [text](url), even when its text is the URL. The tree has all three as links, so the source
 * tells them apart. Only a full URL counts: GFM links www.… too, but an embed needs its https://.
 */
function bareLinks(paragraph: Paragraph, source: string): Link[] {
  const kids = paragraph.children.filter((kid) => !(kid.type === "text" && !kid.value.trim()));
  const bare = (kid: (typeof kids)[number]): kid is Link =>
    kid.type === "link" &&
    kid.position?.start.offset !== undefined &&
    /^<?https?:\/\//.test(source.slice(kid.position.start.offset));
  return kids.length && kids.every(bare) ? (kids as Link[]) : [];
}

const markLink = (link: Link) => {
  link.data = { ...link.data, hProperties: { ...link.data?.hProperties, dataEmbed: "" } };
};

/** Marks the bare links among a parent's own paragraphs: one alone in its paragraph, or in a gallery, every one. */
function mark(parent: Parent, source: string) {
  let inGallery = false;
  for (const node of parent.children) {
    // a gallery's tags are flat pieces of HTML beside the paragraphs inside it
    if (node.type === "html") {
      if (/^<media-gallery\b/.test(node.value)) inGallery = true;
      if (/<\/media-gallery>/.test(node.value)) inGallery = false;
    }
    if (node.type !== "paragraph") continue;
    const links = bareLinks(node, source);
    if (links.length === 1 || (inGallery && links.length)) links.forEach(markLink);
  }
}

/**
 * remark plugin: a bare URL alone in its paragraph is marked to be embedded (`data-embed` on its link), and the
 * renderer chooses how by the URL. Only where an embed makes sense: at the top level, which takes in what a body's HTML
 * wraps, like a figure (markdown keeps the HTML's tags as flat pieces beside the paragraphs), and directly in a callout
 * written in GitHub's alert syntax, so it runs after alerts.ts. In a gallery, bare URLs one to a line (one paragraph)
 * are each marked, as its items. A URL alone in a list item or a quote stays a link, so a list of links never turns into
 * a stack of embeds.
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
