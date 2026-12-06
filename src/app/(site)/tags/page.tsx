// goatboat: 349d5368-d70a-41b8-98cb-c806ae166717
import NextLink from "next/link";
import { Paragraph } from "@/components/typography";
import { NoteCards } from "@/components/site/note-cards";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { TagCloudButton } from "@/components/site/tag-cloud";
import { countTags, listTaggedNotes } from "@/lib/notes";
import { noteTagHref } from "@/lib/page-href";
import { cn } from "@/lib/utils";
import styles from "./page.module.css";

/** Every published note as a card, filterable by tag, as /artifacts is for artifacts. One URL per tag, no combinations. */
export default async function TagsPage({ searchParams }: { searchParams: Promise<{ tag?: string }> }) {
  const { tag } = await searchParams;
  const notes = await listTaggedNotes();
  const tagCounts = countTags(notes);
  const counts = new Map(tagCounts.map(({ tag, count }) => [tag, count]));
  const tags = [...counts.keys()];
  const shown = tag ? notes.filter((item) => item.tags?.includes(tag)) : notes;

  return (
    <PageLayout hideRelated hideToc>
      <PageHeader />

      <nav aria-label="Filter by tag" className={styles.filters}>
        {tagCounts.length > 0 && <TagCloudButton tags={tagCounts} kind="notes" />}
        {[undefined, ...tags].map((filter) => (
          <NextLink
            key={filter ?? "all"}
            href={noteTagHref(filter)}
            aria-current={filter === tag ? "page" : undefined}
            className={cn(styles.filter, filter === tag && styles.filterActive)}
          >
            {filter ?? "all"}
            <span className={styles.count}>{filter ? counts.get(filter) : notes.length}</span>
          </NextLink>
        ))}
      </nav>

      {shown.length === 0 ? (
        <Paragraph>{tag ? `No notes tagged ${tag}.` : "No notes yet."}</Paragraph>
      ) : (
        <NoteCards pages={shown} />
      )}
    </PageLayout>
  );
}
