import { slugifyHeading } from "@/lib/slugify-heading";

// Each component is its element with data-prose, which gives it the site's text style wherever it is
// (src/styles/content.css); a variant adds data-variant. A class passed in always wins over that style.

type HeadingProps = React.HTMLAttributes<HTMLHeadingElement>;

// Text headings get an anchor id, which the sync's table of contents (scripts/headings.mts) links to
const headingId = ({ id, children }: HeadingProps) =>
  id ?? (typeof children === "string" ? slugifyHeading(children) || undefined : undefined);

/** The page's own title: an h1 at the title size, a step under H1, which is for h1s inside markdown. */
export function Title(props: HeadingProps) {
  return <h1 data-prose="" data-variant="title" {...props} />;
}

export function H1(props: HeadingProps) {
  return <h1 data-prose="" {...props} />;
}

export function H2(props: HeadingProps) {
  return <h2 id={headingId(props)} data-prose="" {...props} />;
}

export function H3(props: HeadingProps) {
  return <h3 id={headingId(props)} data-prose="" {...props} />;
}

export function H4(props: HeadingProps) {
  return <h4 id={headingId(props)} data-prose="" {...props} />;
}

export function H5(props: HeadingProps) {
  return <h5 id={headingId(props)} data-prose="" {...props} />;
}

export function H6(props: HeadingProps) {
  return <h6 id={headingId(props)} data-prose="" {...props} />;
}

export function Paragraph(props: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p data-prose="" {...props} />;
}

/** Muted paragraph at body size: the intro under a title, a tagline, an empty-state line. */
export function Lead(props: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p data-prose="" data-variant="lead" {...props} />;
}

/** Small muted paragraph: a one-line summary in a list, side-column copy. */
export function Muted(props: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p data-prose="" data-variant="muted" {...props} />;
}

/** Small, bold, all-caps label: side-column headings, footer columns, Previous/Next. Wrap it in an h2 where it heads a section. */
export function CapsLabel(props: React.HTMLAttributes<HTMLSpanElement>) {
  return <span data-prose="" data-variant="caps-label" {...props} />;
}

export function Small(props: React.HTMLAttributes<HTMLElement>) {
  return <small data-prose="" {...props} />;
}

export function Text(props: React.HTMLAttributes<HTMLSpanElement>) {
  return <span {...props} />;
}

export function Blockquote(props: React.BlockquoteHTMLAttributes<HTMLQuoteElement>) {
  return <blockquote data-prose="" {...props} />;
}

interface ListProps extends React.HTMLAttributes<HTMLUListElement | HTMLOListElement> {
  ordered?: boolean;
  /** An ordered list's first number, when it doesn't count from 1 */
  start?: number;
}

export function List({ ordered, ...props }: ListProps) {
  const Tag = ordered ? "ol" : "ul";
  return <Tag data-prose="" {...props} />;
}

export function ListItem(props: React.LiHTMLAttributes<HTMLLIElement>) {
  return <li {...props} />;
}

export function Bold(props: React.HTMLAttributes<HTMLElement>) {
  return <strong data-prose="" {...props} />;
}

export function Italic(props: React.HTMLAttributes<HTMLElement>) {
  return <em data-prose="" {...props} />;
}

export function Underline(props: React.HTMLAttributes<HTMLElement>) {
  return <u data-prose="" {...props} />;
}

export function Strikethrough(props: React.HTMLAttributes<HTMLElement>) {
  return <s data-prose="" {...props} />;
}

export function Highlight(props: React.HTMLAttributes<HTMLElement>) {
  return <mark data-prose="" {...props} />;
}

export function InlineCode(props: React.HTMLAttributes<HTMLElement>) {
  return <code data-prose="" {...props} />;
}
