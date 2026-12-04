import NextLink from "next/link";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { MarkdownRenderer } from "@/components/markdown/MarkdownRenderer";
import { H2, H3, Lead, Muted, Title } from "@/components/typography";
import { NoteCards } from "@/components/site/note-cards";
import { PageLayout } from "@/components/site/page-layout";
import { getContentByPath, getNotesNav, listProjects, type NotesSection } from "@/lib/goatboat";
import { isVisible } from "@/lib/page-meta";
import styles from "./page.module.css";

type Props = { params: Promise<{ slug: string }> };

/** A project's notes home: its README, then every section and its pages, then each subproject's. */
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
  // A subproject's notes live on its parent's notes home, under its own heading
  if (project.parent) redirect(`/projects/${project.parent}/notes#${slug}`);

  const sections = nav?.sections ?? [];
  const subprojects = nav?.subprojects ?? [];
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
      {sections.length || subprojects.length ? (
        <>
          {sections.map((section) => (
            <Section key={section.slug} section={section} Heading={H2} />
          ))}
          {subprojects.map((sub) => (
            <section key={sub.slug} className={styles.subproject}>
              <H2 id={sub.slug}>{sub.title}</H2>
              {sub.tagline && <Muted>{sub.tagline}</Muted>}
              {sub.sections.map((section) => (
                <Section key={section.slug} section={section} Heading={H3} idPrefix={`${sub.slug}-`} />
              ))}
            </section>
          ))}
        </>
      ) : (
        <Lead>No notes yet.</Lead>
      )}
    </PageLayout>
  );
}

function Section({
  section,
  Heading,
  idPrefix = "",
}: {
  section: NotesSection;
  Heading: typeof H2;
  idPrefix?: string;
}) {
  return (
    <section className={styles.section}>
      {/* the count makes children more than a string, so the anchor id is given, not derived */}
      <Heading id={idPrefix + section.slug}>
        {section.title}
        <span className={styles.count}> · {section.pages.length}</span>
      </Heading>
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
  );
}
