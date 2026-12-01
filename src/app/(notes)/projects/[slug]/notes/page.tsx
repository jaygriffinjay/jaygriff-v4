import NextLink from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { MarkdownRenderer } from "@/components/markdown/MarkdownRenderer";
import { H2, Lead, Muted, Title } from "@/components/typography";
import { NoteCards } from "@/components/site/note-cards";
import { PageLayout } from "@/components/site/page-layout";
import { getContentByPath, getNotesNav, listProjects } from "@/lib/goatboat";
import { isVisible } from "@/lib/page-meta";
import styles from "./page.module.css";

type Props = { params: Promise<{ slug: string }> };

/** A project's notes home: its README, then every section and its pages. */
export default async function ProjectNotesPage({ params }: Props) {
  const { slug } = await params;
  const [project, nav] = await Promise.all([
    listProjects().then((all) => all.find((p) => p.slug === slug)),
    getNotesNav(slug),
  ]);
  if (!project) {
    // A renamed project's old address redirects to its new one
    const moved = await getContentByPath(`/projects/${slug}/notes`);
    if (moved && "redirectTo" in moved) permanentRedirect(moved.redirectTo);
    notFound();
  }
  if (!isVisible(project)) notFound();

  const sections = nav?.sections ?? [];
  const readmePath = sections.find((s) => s.slug === "readme")?.pages[0]?.path;
  const readme = readmePath ? await getContentByPath(readmePath) : null;
  const readmeBody = readme && !("redirectTo" in readme) ? readme.item.body : null;

  return (
    <PageLayout hideRelated hideToc>
      <Title>{project.title} notes</Title>
      {project.tagline && <Lead>{project.tagline}</Lead>}
      {readmeBody && (
        <div className={styles.readme}>
          <MarkdownRenderer source={readmeBody} />
        </div>
      )}
      {sections.length ? (
        sections.map((section) => (
          <section key={section.slug} className={styles.section}>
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
              <NoteCards pages={section.pages} className={styles.cards} />
            )}
          </section>
        ))
      ) : (
        <Lead>No notes yet.</Lead>
      )}
    </PageLayout>
  );
}
