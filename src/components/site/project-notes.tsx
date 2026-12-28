import NextLink from "next/link";
import { notFound, redirect } from "next/navigation";
import { MarkdownRenderer } from "@/components/markdown/MarkdownRenderer";
import { H2, Lead, Muted, Title } from "@/components/typography";
import { ReportTitle } from "@/components/site/mobile-menu";
import { NoteCards } from "@/components/site/note-cards";
import { PageLayout } from "@/components/site/page-layout";
import { ProjectTree } from "@/components/site/project-tree";
import { formatDate } from "@/lib/dates";
import { getContentByPath, getNotesNav, type NotesSection, type Project } from "@/lib/goatboat";
import { isVisible } from "@/lib/page-meta";
import { partFilters, partLabel, sectionsFor } from "@/lib/parts";
import styles from "./project-notes.module.css";

const RECENT = 10;

/**
 * A project's notes home, at /notes/<slug>: its README, then every section and its pages. A project with subprojects
 * shows theirs here too, merged into the same sections, with a filter (All, each subproject) kept in the URL.
 * A subproject's own address leads here, filtered to it. `all` is every project, for the subprojects' cards.
 */
export async function ProjectNotes({ project, all, asked }: { project: Project; all: Project[]; asked?: string }) {
  const slug = project.slug;
  const nav = await getNotesNav(slug);
  if (!isVisible(project)) notFound();
  if (nav && nav.project.slug !== slug) redirect(`/notes/${nav.project.slug}?part=${slug}`);

  const filters = nav ? partFilters(nav) : [];
  const part = filters.some((f) => f.slug === asked) ? asked! : null;
  const sections = sectionsFor(nav?.sections ?? [], part);
  const readmePath = sections.find((s) => s.slug === "readme")?.pages[0]?.path;
  const readme = readmePath ? await getContentByPath(readmePath) : null;
  const readmeBody = readme && !("redirectTo" in readme) ? readme.item.body : null;
  // Only worth a list of its own once there are more notes than it would show
  const pages = sections.flatMap((s) => s.pages);
  const recent =
    nav?.parts?.length && pages.length > RECENT
      ? [...pages]
          .filter((p) => p.publishedAt)
          .sort((a, b) => b.publishedAt!.localeCompare(a.publishedAt!))
          .slice(0, RECENT)
      : [];
  const tagOf = (slugOfPart?: string) => (part || !nav ? undefined : partLabel(nav, slugOfPart));

  return (
    <PageLayout hideRelated hideToc>
      <ReportTitle title={project.title} />
      <Title>
        {project.title} notes
        {filters.length > 0 && nav && <span className={styles.titlePart}> · {part ? partLabel(nav, part) : "All"}</span>}
      </Title>
      {project.tagline && <Lead>{project.tagline}</Lead>}
      {filters.length > 0 && (
        <ProjectTree
          project={project}
          parts={(nav?.parts ?? []).flatMap((p) => all.find((q) => q.slug === p.slug) ?? [])}
          filters={filters}
          current={part}
          base={`/notes/${slug}`}
        />
      )}
      {readmeBody && (
        <div className={styles.readme}>
          <MarkdownRenderer source={readmeBody} />
        </div>
      )}
      {recent.length > 0 && (
        <section className={styles.section}>
          <H2 id="recent">Recently added</H2>
          <ol className={styles.recent}>
            {recent.map((page) => (
              <li key={page.path} className={styles.recentRow}>
                <time dateTime={page.publishedAt!} className={styles.recentDate}>
                  {formatDate(page.publishedAt!)}
                </time>
                <NextLink href={page.path} className={styles.recentTitle}>
                  {page.title}
                </NextLink>
                {tagOf(page.part) && <span className={styles.recentPart}>{tagOf(page.part)}</span>}
              </li>
            ))}
          </ol>
        </section>
      )}
      {sections.length ? (
        sections.map((section) => <Section key={section.slug} section={section} tagOf={tagOf} />)
      ) : (
        <Lead>No notes yet.</Lead>
      )}
    </PageLayout>
  );
}

function Section({ section, tagOf }: { section: NotesSection; tagOf: (part?: string) => string | undefined }) {
  return (
    <section className={styles.section}>
      {/* the count makes children more than a string, so the anchor id is given, not derived */}
      <H2 id={section.slug}>
        {section.title}
        <span className={styles.count}> · {section.pages.length}</span>
      </H2>
      {/* Unfiled is the leftovers, so it stays a plain list rather than matching the real sections */}
      {section.slug === "unfiled" ? (
        <ul className={styles.pages}>
          {section.pages.map((page) => (
            <li key={page.path}>
              <NextLink href={page.path} className={styles.link}>
                {page.title}
              </NextLink>
              {page.description && <Muted className={styles.description}>{page.description}</Muted>}
            </li>
          ))}
        </ul>
      ) : (
        <NoteCards pages={section.pages.map((p) => ({ ...p, tag: tagOf(p.part) }))} className={styles.cards} />
      )}
    </section>
  );
}
