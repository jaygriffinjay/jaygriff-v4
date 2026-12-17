import type { Blockquote, Nodes, Root } from "mdast";

// The marker on a quote's first line, alone: [!NOTE], in any case
const MARKER = /^\[!([A-Za-z]+)\][ \t]*(?:\n|$)/;

/** The quote as a callout, if its first line is a marker for one of the kinds: the marker comes off its text. */
function toCallout(quote: Blockquote, kinds: string[]) {
  const first = quote.children[0];
  if (first?.type !== "paragraph") return;
  const text = first.children[0];
  if (text?.type !== "text") return;
  const match = text.value.match(MARKER);
  const kind = match?.[1].toLowerCase();
  if (!match || !kind || !kinds.includes(kind)) return;
  // nothing may follow the marker on its line (goatboat's check holds a body to that), so it and its line end come off
  text.value = text.value.slice(match[0].length);
  if (!text.value) first.children.shift();
  // a marker with the text a blank line below it leaves its own paragraph empty
  if (!first.children.length) quote.children.shift();
  // the quote becomes an aside, as if written <aside data-kind="…">, so it reaches the component map the same way
  quote.data = { ...quote.data, hName: "aside", hProperties: { dataKind: kind } };
}

function walk(node: Nodes, kinds: string[]) {
  if (node.type === "blockquote") toCallout(node, kinds);
  if ("children" in node) node.children.forEach((child) => walk(child, kinds));
}

/**
 * remark plugin: GitHub's alert syntax as a callout. A quote whose first line is a kind's marker alone becomes the same
 * aside a body writes as `<aside data-kind="tip">`, so both render as one Callout:
 *
 * > [!TIP]
 * > Helpful advice.
 *
 * `kinds` are the callout's kinds as the body format gives them (aside's data-kind values, allowlist.ts). A marker
 * that isn't one leaves the quote a quote, as GitHub does.
 */
export function remarkAlerts(kinds: string[]) {
  return (tree: Root) => walk(tree, kinds);
}
