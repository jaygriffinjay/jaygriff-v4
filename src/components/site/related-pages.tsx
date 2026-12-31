import { Text } from "@/components/typography";
import type { ContentItem } from "@/lib/goatboat";
import { getCurrentPage } from "@/lib/page-meta";
import { cn } from "@/lib/utils";
import { DotIcon } from "./dot-icon";
import { RelatedCards } from "./related-cards";
import styles from "./related-pages.module.css";

/** Where to see everything of a page's kind: its project's notes for a note, the games for a game. `label` is short, for
 * the card, and `name` says all of it. Null when there's no such place */
function allLike({ path, type, tags, project }: ContentItem) {
  if (type === "artifact") {
    return tags?.includes("browser-games")
      ? { label: "Games", name: "games", href: "/games" }
      : { label: "Gems", name: "gems", href: "/gems" };
  }
  if (path.startsWith("/notes/")) {
    return project && !project.unfiled
      ? { label: "Notes", name: `${project.title} notes`, href: `/notes/${project.slug}` }
      : { label: "Notes", name: "notes", href: "/notes" };
  }
  return path.startsWith("/projects/") ? { label: "Projects", name: "projects", href: "/projects" } : null;
}

/** Pages that share tags, a project or a parent with the current page, from goatboat, best first, in a carousel of cards in their projects' colours; a related artifact's picture opens it right there. With a gutter beside the page, the heading is out there on its side, and scrolls away with the cards; without one, it's over them. With `grounded`, it's on a background of its own, which parts it from the page, and the page ends itself (docs-layout.tsx); otherwise three dots over it do. */
export async function RelatedPages({ grounded = false, className }: { grounded?: boolean; className?: string }) {
  const page = await getCurrentPage();
  if (!page?.related?.length) return null;

  return (
    <section aria-labelledby="related-heading" className={cn(styles.section, className)} data-grounded={grounded || undefined}>
      {!grounded && <DotIcon name="end" className={styles.mark} />}
      <h2 id="related-heading" className={styles.heading}>
        Related
      </h2>
      <div className={styles.line}>
        <RelatedCards
          pages={page.related}
          all={allLike(page.item)}
          lead={
            <li aria-hidden className={styles.side}>
              <Text className={styles.sideHeading}>Related</Text>
            </li>
          }
          className={styles.cards}
        />
      </div>
    </section>
  );
}
