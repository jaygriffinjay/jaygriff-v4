import type { Nodes, Root } from "mdast";

/**
 * The options a code fence may take, after its language, and the attribute each becomes on the fence's `code`
 * element (hast's property names): ```ts title="src/a.ts" nolines
 *
 * - `title`: the file name in the block's header, which also picks its icon
 * - `nolines`: no line numbers
 * - `noheader`: no header; copy and wrap float over the code
 * - `fit`: as wide as the code, not the column
 *
 * Anything else on the line is dropped. The allowlist keeps exactly these attributes on `code`.
 */
export const FENCE_OPTIONS: Record<string, string> = {
  title: "dataTitle",
  nolines: "dataNolines",
  noheader: "dataNoheader",
  fit: "dataFit",
};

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

function walk(node: Nodes) {
  if (node.type === "code" && node.meta) {
    const properties: Record<string, string> = {};
    for (const [name, value] of parseFenceOptions(node.meta)) {
      if (name in FENCE_OPTIONS) properties[FENCE_OPTIONS[name]] = value;
    }
    // hProperties land on the fence's code element; as attributes they survive rehype-raw, which rebuilds the tree
    // and drops anything else carried on a node (the raw meta string included)
    node.data = { ...node.data, hProperties: { ...node.data?.hProperties, ...properties } };
  }
  if ("children" in node) node.children.forEach(walk);
}

/** remark plugin: reads each fence's options (see FENCE_OPTIONS) into attributes on its code element. */
export function remarkFenceOptions() {
  return (tree: Root) => walk(tree);
}
