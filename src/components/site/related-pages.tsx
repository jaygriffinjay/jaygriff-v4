import { CapsLabel } from "@/components/typography";
import { getCurrentPage } from "@/lib/page-meta";
import { cn } from "@/lib/utils";
import { NoteCards } from "./note-cards";
import styles from "./related-pages.module.css";

/** Pages that share tags, a project or a parent with the current page, from goatboat, as the same cards a project's notes home uses; a related artifact's picture opens it right there. */
export async function RelatedPages({ className }: { className?: string }) {
  const page = await getCurrentPage();
  const related = page?.related ?? [];
  if (!related.length) return null;

  return (
    <section aria-labelledby="related-heading" className={cn(styles.section, className)}>
      <h2 id="related-heading" className={styles.heading}>
        <CapsLabel>Related</CapsLabel>
      </h2>
      <NoteCards pages={related} columns={4} ellipsis="bright" className={styles.cards} />
    </section>
  );
}
