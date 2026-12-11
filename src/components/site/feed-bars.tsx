import NextLink from "next/link";
import { Box } from "lucide-react";
import type { ContentItem, NotesNav } from "@/lib/goatboat";
import type { RelatedNote } from "@/lib/related";
import { RelatedPanel } from "./byline-chips";
import { NotesBar } from "./notes-bar";
import styles from "./feed-bars.module.css";

/** In the database every markdown or code page is a "page"; the ones under /notes are notes, so they say so. Artifacts are gems, as their page (/gems) calls them. A project's home page in the feed stands for the project. */
const typeLabel = (item: ContentItem) =>
  item.projectCard
    ? "project"
    : item.type === "page" && item.path.startsWith("/notes/")
      ? "note"
      : item.type === "artifact"
        ? "gem"
        : item.type;

const typeHref = (item: ContentItem) =>
  item.projectCard ? "/projects" : item.type === "artifact" ? "/gems" : item.type === "post" ? "/posts" : "/notes";

/**
 * A feed entry's details as bars, like an article's byline: its type, its time, its project, which opens that
 * project's notes in the panel, and Related, which opens every note sharing one of its tags.
 */
export function FeedBars({
  item,
  time,
  nav,
  related,
}: {
  item: ContentItem;
  time: string | null;
  /** The project's notes, for its panel; without them the project bar links to its page. */
  nav: NotesNav | null;
  related: RelatedNote[];
}) {
  const project = item.project && (
    <>
      <Box aria-hidden="true" className={styles.icon} />
      {item.project.title}
    </>
  );
  return (
    <div className={styles.bars}>
      <NextLink href={typeHref(item)} className={styles.bar}>
        {typeLabel(item)}
      </NextLink>
      {time && (
        <NextLink href={item.path} className={styles.bar}>
          {time}
        </NextLink>
      )}
      {item.project &&
        (nav ? (
          <NotesBar nav={nav} trigger={project} triggerClassName={styles.bar} />
        ) : (
          <NextLink href={`/projects/${item.project.slug}`} className={styles.bar}>
            {project}
          </NextLink>
        ))}
      {related.length > 0 && <RelatedPanel item={item} related={related} triggerClassName={styles.bar} />}
    </div>
  );
}
