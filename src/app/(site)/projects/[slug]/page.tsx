import NextLink from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { H2, Lead, Paragraph, Title } from "@/components/typography";
import { PageLayout } from "@/components/site/page-layout";
import { getContentByPath, getNotesNav, listProjects } from "@/lib/goatboat";
import { visibleProjects } from "@/lib/page-meta";
import styles from "./page.module.css";

type Props = { params: Promise<{ slug: string }> };

/** A project's home: what it is, what it's part of or made of, and the way into its notes. */
export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const all = await listProjects();
  const project = all.find((p) => p.slug === slug);
  if (!project) {
    // A renamed project's old address redirects to its new one
    const moved = await getContentByPath(`/projects/${slug}`);
    if (moved && "redirectTo" in moved) permanentRedirect(moved.redirectTo);
    notFound();
  }
  const shown = visibleProjects(all);
  if (!shown.includes(project)) notFound();
  const parent = shown.find((p) => p.id === project.parentId);
  const subprojects = shown.filter((p) => p.parentId === project.id);
  const nav = await getNotesNav(slug);
  // A subproject's notes sit on its parent's notes home, under its own heading
  const notesHref = parent ? `/projects/${parent.slug}/notes#${slug}` : `/projects/${slug}/notes`;
  const hasNotes = parent
    ? !!nav?.subprojects?.some((s) => s.slug === slug)
    : !!(nav?.sections.length || nav?.subprojects?.length);

  return (
    <PageLayout hideRelated hideToc>
      <Title>{project.title}</Title>
      {project.tagline && <Lead>{project.tagline}</Lead>}
      {parent && (
        <Paragraph>
          Part of{" "}
          <NextLink href={`/projects/${parent.slug}`} className={styles.link}>
            {parent.title}
          </NextLink>
          .
        </Paragraph>
      )}
      {project.description && <Paragraph>{project.description}</Paragraph>}
      {subprojects.length > 0 && (
        <>
          <H2>Parts</H2>
          <ul className={styles.subprojects}>
            {subprojects.map((sub) => (
              <li key={sub.id}>
                <NextLink href={`/projects/${sub.slug}`} className={styles.link}>
                  {sub.title}
                </NextLink>
                {sub.tagline && <span className={styles.tagline}> {sub.tagline}</span>}
              </li>
            ))}
          </ul>
        </>
      )}
      {hasNotes && (
        <Paragraph>
          <NextLink href={notesHref} className={styles.link}>
            Read the notes →
          </NextLink>
        </Paragraph>
      )}
    </PageLayout>
  );
}
