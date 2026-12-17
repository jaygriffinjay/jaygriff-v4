import type { Nodes, Root } from "mdast";

// One attribute as HTML writes it: a name, then optionally = and a value, double-quoted, single-quoted or bare
const ATTRIBUTE = /([a-z][a-z0-9-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/gi;

/** A fence's options string read as HTML attributes: `title="a.ts" nolines` gives title → "a.ts", nolines → "". */
export function parseFenceOptions(meta: string): Map<string, string> {
  const options = new Map<string, string>();
  for (const [, name, double, single, bare] of meta.matchAll(ATTRIBUTE)) {
    options.set(name.toLowerCase(), double ?? single ?? bare ?? "");
  }
  return options;
}

function walk(node: Nodes, options: Record<string, string>) {
  if (node.type === "code" && node.meta) {
    const properties: Record<string, string> = {};
    for (const [name, value] of parseFenceOptions(node.meta)) {
      if (name in options) properties[options[name]] = value;
    }
    // hProperties land on the fence's code element; as attributes they survive rehype-raw, which rebuilds the tree
    // and drops anything else carried on a node (the raw meta string included)
    node.data = { ...node.data, hProperties: { ...node.data?.hProperties, ...properties } };
  }
  if ("children" in node) node.children.forEach((child) => walk(child, options));
}

/**
 * remark plugin: reads each fence's options into attributes on its code element. `options` maps each option a fence
 * may take to its attribute (hast's property names), as the body format gives them (allowlist.ts):
 * ```ts title="src/a.ts" nolines
 *
 * - `title`: the file name in the block's header, which also picks its icon
 * - `nolines`: no line numbers
 * - `noheader`: no header; copy and wrap float over the code
 * - `fit`: as wide as the code, not the column
 * - `highlight`: lines to mark for emphasis, by the numbers shown ("3-5,8")
 * - `diff`: each line starts with +, - or a space, as git prints a diff, and is marked added or removed
 * - `start`: the first line's number, for an excerpt from further down a file
 *
 * Anything else on the line is dropped. The format keeps exactly these attributes on `code`.
 */
export function remarkFenceOptions(options: Record<string, string>) {
  return (tree: Root) => walk(tree, options);
}
