import { cn } from "@/lib/utils";
import styles from "./figure.module.css";

/**
 * Something captioned or titled: an image, a video, code, a table, a quote. A title names it, above it, as a caps
 * label; a caption describes it, under it. Both are centred, as is what they frame when it's narrower than the column
 * (a small picture, a table, a fitted code block). Round a picture the figure is as wide as the picture, so a long
 * caption wraps under it instead of running across the page. Markdown's captioned images and a body's <figure> both render as this: a
 * figcaption written first is the title, one written last the caption.
 */
export function Figure({
  title,
  caption,
  children,
  className,
}: {
  /** The title, above the content */
  title?: React.ReactNode;
  /** The caption, under the content */
  caption?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <figure className={cn(styles.figure, className)}>
      {/* the caps label's look, from the site's text styles, on the figcaption itself */}
      {title && (
        <figcaption data-prose="" data-variant="caps-label" className={styles.title}>
          {title}
        </figcaption>
      )}
      {children}
      {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
    </figure>
  );
}
