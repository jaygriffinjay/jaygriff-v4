import { cache } from "react";
import type { Options as Schema } from "rehype-sanitize";
import { getBodyFormat } from "@/lib/goatboat";

/**
 * The format's whole vocabulary, as the renderer uses it: every element a page body may contain and the attributes
 * each may carry, as a rehype-sanitize schema, and the options a code fence takes (fence-options.ts). goatboat owns
 * the format (its src/lib/format.ts, read here from /api/format), since bodies are submitted, stored and read there,
 * and checks a body against the same list. Anything else is dropped as the body is rendered:
 *
 * - an element not listed is unwrapped: the tag goes, its text stays, as HTML treats an unknown element;
 * - an element in `strip` (scripts, styles, frames and their like) goes with everything inside it;
 * - an attribute not listed is dropped, which takes `style`, `class` and every `on…` handler with it.
 *
 * Adding to the format is an edit in goatboat; an element that needs a component also gets one in MarkdownRenderer.
 * Read once a request, however many bodies the page renders.
 */
export const bodyFormat = cache(async () => {
  const { fenceOptions, attributes, ...rest } = await getBodyFormat();
  // JSON has no regex, so goatboat sends a pattern as { pattern }: the schema takes a RegExp
  const schema: Schema = {
    ...rest,
    attributes: Object.fromEntries(
      Object.entries(attributes).map(([tag, list]) => [
        tag,
        list.map((attribute) =>
          typeof attribute === "string"
            ? attribute
            : [
                attribute[0],
                ...attribute
                  .slice(1)
                  .map((value) => (typeof value === "object" ? new RegExp(value.pattern) : value)),
              ],
        ),
      ]),
    ) as Schema["attributes"],
  };
  // a callout's kinds, the values an aside's data-kind may take, which GitHub's alert markers name too (alerts.ts)
  const kind = attributes.aside?.find((attribute) => typeof attribute !== "string" && attribute[0] === "dataKind");
  const calloutKinds = typeof kind === "object" ? kind.slice(1).filter((value) => typeof value === "string") : [];
  return { schema, fenceOptions, calloutKinds };
});
