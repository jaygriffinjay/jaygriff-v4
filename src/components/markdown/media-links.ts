import type { Element, Root } from "hast";
import type { BodyImages } from "@/lib/goatboat";

/** What a library file is drawn as: a video, an image, or nothing (an artifact's html page isn't a picture). */
function drawnAs(file: BodyImages[string], href: string): "img" | "video" | undefined {
  if (file.kind === "html") return;
  if (file.kind) return file.kind === "video" ? "video" : "img";
  // a goatboat that doesn't send the kind yet: a file with a still frame, or a video's extension, is a video
  return file.poster || /\.(mp4|webm|mov)$/i.test(new URL(href).pathname) ? "video" : "img";
}

function replace(parent: Root | Element, images: BodyImages) {
  parent.children = parent.children.map((node) => {
    if (node.type !== "element") return node;
    replace(node, images);
    const href = node.properties.href;
    if (node.tagName !== "a" || node.properties.dataEmbed === undefined || typeof href !== "string") return node;
    const file = images[href];
    const tagName = file && drawnAs(file, href);
    if (!tagName) return node;
    // the file as markdown's image or HTML's <video controls> would have it; its alt, size and poster come from the
    // library when it's drawn
    const properties = tagName === "video" ? { src: href, controls: true } : { src: href, alt: "" };
    return { type: "element", tagName, properties, children: [] } satisfies Element;
  });
}

/**
 * rehype plugin, after the allowlist and before unwrapping: a bare link marked to embed (embeds.ts) that names a
 * library image or video becomes that image, or the video with its controls. From there it's drawn like one written as
 * markdown or HTML: alone in its paragraph it stands on its own, in a figure it's the figure's, in a gallery it's an
 * item. `images` is the body's library files from goatboat, by url; a link to anything else is left for Embed.
 */
export function rehypeMediaLinks(images: BodyImages) {
  return (tree: Root) => replace(tree, images);
}
