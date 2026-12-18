import type { Element, ElementContent, Root, RootContent } from "hast";

// What markdown leaves standing alone in a paragraph that isn't prose: the paragraph round it goes
const STANDALONE = new Set(["img", "video"]);

const isBlank = (node: RootContent | ElementContent) => node.type === "text" && !node.value.trim();

/** The one element a paragraph holds, ignoring the whitespace around it; none if it holds anything else. */
function onlyChild(p: Element): Element | undefined {
  const kids = p.children.filter((kid) => !isBlank(kid));
  return kids.length === 1 && kids[0].type === "element" ? kids[0] : undefined;
}

/** An image with a title, standing alone: a figure holding the image, its title as the caption. */
function figureFor(img: Element): Element {
  const { title, ...properties } = img.properties;
  return {
    type: "element",
    tagName: "figure",
    properties: {},
    children: [
      { ...img, properties },
      { type: "element", tagName: "figcaption", properties: {}, children: [{ type: "text", value: String(title) }] },
    ],
  };
}

/** Media written one after another with nothing else in their paragraph, a video among them; none otherwise. */
function mediaRun(p: Element): Element[] | undefined {
  const kids = p.children.filter((kid) => !isBlank(kid));
  const media = kids.filter((kid): kid is Element => kid.type === "element" && STANDALONE.has(kid.tagName));
  return media.length > 1 && media.length === kids.length && media.some((kid) => kid.tagName === "video")
    ? media
    : undefined;
}

function unwrap(parent: Root | Element) {
  parent.children = parent.children.flatMap((node) => {
    if (node.type !== "element") return node;
    unwrap(node);
    if (node.tagName === "p") {
      const only = onlyChild(node);
      if (only && STANDALONE.has(only.tagName)) {
        return only.tagName === "img" && only.properties.title ? figureFor(only) : only;
      }
      // several, with a video among them: each its own block, as a video plays in the site's player, a block that
      // can't sit in a paragraph
      const run = mediaRun(node);
      if (run) return run;
      // a link marked to embed (embeds.ts): the embed is a block of its own, and one that falls back to a link puts
      // the paragraph back itself
      if (only?.tagName === "a" && only.properties.dataEmbed !== undefined) return only;
    }
    // A caption written over several lines (to hold markdown) is one paragraph inside the figcaption: the caption is
    // its text, not a paragraph
    if (node.tagName === "figcaption") {
      const kids = node.children.filter((kid) => !isBlank(kid));
      if (kids.length === 1 && kids[0].type === "element" && kids[0].tagName === "p") node.children = kids[0].children;
    }
    return node;
  });
}

/**
 * rehype plugin, after the allowlist: removes the paragraphs markdown puts round things that aren't prose, so they're
 * blocks of the page like any other.
 *
 * - An image or a video alone in its paragraph stands on its own; an image with a title becomes a figure, its title the
 *   caption (markdown's way of captioning).
 * - Media one after another in a paragraph with a video among them stand on their own too, each a block.
 * - A bare URL marked to embed stands on its own too.
 * - A figcaption's single paragraph becomes the caption's own text.
 *
 * Paragraphs inside a details or a callout stay: those hold prose.
 */
export function rehypeUnwrap() {
  return (tree: Root) => unwrap(tree);
}
