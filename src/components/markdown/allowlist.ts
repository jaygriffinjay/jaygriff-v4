import type { Options as Schema } from "rehype-sanitize";
import { FENCE_OPTIONS } from "./fence-options";

/**
 * The format's whole vocabulary: every element a page body may contain and the attributes each may carry, as a
 * rehype-sanitize schema (see the spec, /notes/portable-content-format). It covers what markdown itself produces and
 * the HTML a body may write. Anything else is dropped as the body is rendered:
 *
 * - an element not listed is unwrapped: the tag goes, its text stays, as HTML treats an unknown element;
 * - an element in `strip` (scripts, styles, frames and their like) goes with everything inside it;
 * - an attribute not listed is dropped, which takes `style`, `class` and every `on…` handler with it.
 *
 * Attribute names are hast's property names (`autoPlay`, `dataFootnoteRef`), not HTML's. Adding to the format is an
 * edit here, and later in goatboat's check, which uses the same list.
 */
export const contentSchema: Schema = {
  tagNames: [
    // what markdown and GFM produce
    "a",
    "blockquote",
    "br",
    "code",
    "del",
    "em",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "hr",
    "img",
    "input",
    "li",
    "ol",
    "p",
    "pre",
    "section",
    "strong",
    "sup",
    "table",
    "tbody",
    "td",
    "th",
    "thead",
    "tr",
    "ul",
    // the HTML a body may write: the first slice
    "details",
    "summary",
    "figure",
    "figcaption",
    "kbd",
    "sub",
    "mark",
    "video",
    // added text, the other half of an edit: <del>old</del> <ins>new</ins>
    "ins",
    // what HTML written elsewhere uses: struck, bold, italic and underlined text, and fine print. Markdown's ~~, ** and
    // * make del, strong and em, which look the same
    "s",
    "b",
    "i",
    "u",
    "small",
    // the format's own elements, for what neither markdown nor HTML has; hyphenated, as HTML requires
    "code-block",
  ],
  attributes: {
    // links, and GFM's footnote references and the links back from each note
    a: ["href", "title", "id", "ariaDescribedBy", "ariaLabel", "dataFootnoteRef", "dataFootnoteBackref", ["className", "data-footnote-backref"]],
    // a fence's language, which picks the highlighter, and its options (fence-options.ts)
    code: [["className", /^language-./], ...Object.values(FENCE_OPTIONS)],
    // the hidden "Footnotes" heading GFM puts over the notes
    h2: ["id", ["className", "sr-only"]],
    // an image's place in the column when it's narrower: left, center or right
    img: ["src", "alt", "title", ["align", "left", "center", "right"]],
    // a task list's checkbox, always disabled
    input: ["type", "checked", "disabled"],
    // a task list's items, and each footnote (by id)
    li: ["id", ["className", "task-list-item"]],
    ol: ["start", ["className", "contains-task-list"]],
    ul: [["className", "contains-task-list"]],
    // the footnotes at the end of a page
    section: ["dataFootnotes", ["className", "footnotes"]],
    // a table column's alignment, from GFM's :--: syntax
    th: ["align"],
    td: ["align"],
    details: ["open"],
    // an edit's halves: a link to why it was made, and when
    del: ["cite", "dateTime"],
    ins: ["cite", "dateTime"],
    // a video's place in the column when it's narrower, as an image's
    // several fences as one block: the fence options that apply to the whole block (a fence's title stays its own)
    "code-block": ["nolines", "noheader", "fit"],
    video: ["src", "controls", "autoPlay", "loop", "muted", "poster", ["align", "left", "center", "right"]],
  },
  // a table's parts only inside a table
  ancestors: {
    tbody: ["table"],
    td: ["table"],
    th: ["table"],
    thead: ["table"],
    tr: ["table"],
  },
  // a task list's checkbox can't be turned into a working one
  required: {
    input: { disabled: true, type: "checkbox" },
  },
  // links and files on the web, or relative to the site; never javascript: and the like
  protocols: {
    href: ["http", "https", "mailto"],
    src: ["http", "https"],
    poster: ["http", "https"],
    cite: ["http", "https"],
  },
  // removed with everything inside them, not just unwrapped
  strip: ["script", "style", "iframe", "object", "embed", "noscript", "template", "textarea", "title", "svg", "math"],
  // ids are kept as written: this content isn't hostile, and heading and footnote links depend on them
  clobber: [],
};
