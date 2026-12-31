import type { ContentItem } from "@/lib/goatboat";
import { getCurrentPage } from "@/lib/page-meta";
import { cn } from "@/lib/utils";
import { RelatedCards } from "./related-cards";
import styles from "./related-pages.module.css";

/** Where to see everything of a page's kind: its project's notes for a note, the games for a game. Null when there's no
 * such place */
function allLike({ path, type, tags, project }: ContentItem) {
  if (type === "artifact") {
    return tags?.includes("browser-games") ? { label: "Games", href: "/games" } : { label: "Gems", href: "/gems" };
  }
  if (path.startsWith("/notes/")) {
    return project && !project.unfiled
      ? { label: `${project.title} notes`, href: `/notes/${project.slug}` }
      : { label: "Notes", href: "/notes" };
  }
  return path.startsWith("/projects/") ? { label: "Projects", href: "/projects" } : null;
}

/** Pages that share tags, a project or a parent with the current page, from goatboat, best first, in a carousel of cards in their projects' colours; a related artifact's picture opens it right there. With `grounded`, it's on a background of its own, which parts it from the page, so it has no rule or room above. */
export async function RelatedPages({ grounded = false, className }: { grounded?: boolean; className?: string }) {
  const page = await getCurrentPage();
  if (!page?.related?.length) return null;

  return (
    <section aria-labelledby="related-heading" className={cn(styles.section, className)} data-grounded={grounded || undefined}>
      <h2 id="related-heading" className={styles.heading}>
        Related
      </h2>
      <RelatedCards pages={page.related} all={allLike(page.item)} className={styles.cards} />
    </section>
  );
}
