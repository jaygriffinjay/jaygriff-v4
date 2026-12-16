import { cn } from "@/lib/utils";
import styles from "./PageBody.module.css";

/**
 * The standard container for a page's content: sets the space between blocks and around headings,
 * and the scroll offset for jumping to one. Every page gets it from PageLayout, and markdown renders
 * straight into it, so they all follow the same rules. The rules reach direct children only.
 *
 * `data-content` marks it as page content: an element in it with no class of its own gets the site's text styles
 * (src/styles/content.css), so markdown's output and HTML written in a body look right with no component.
 */
export function PageBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn(styles.body, className)} data-content="">
      {children}
    </div>
  );
}
