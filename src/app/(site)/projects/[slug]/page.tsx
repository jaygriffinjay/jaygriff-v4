import Image from "next/image";
import NextLink from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { H2, Lead, Paragraph, Title } from "@/components/typography";
import { ReportProject } from "@/components/site/mobile-menu";
import { PageLayout } from "@/components/site/page-layout";
import { CENTERED } from "@/components/site/project-entry";
import { ProjectLinks } from "@/components/site/project-links";
import { StageDot, StageTag } from "@/components/site/project-stage";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/dates";
import { getContentByPath, getNotesNav, listProjects } from "@/lib/goatboat";
import { menuProject } from "@/lib/menu";
import { visibleProjects } from "@/lib/page-meta";
import styles from "./page.module.css";

type Props = { params: Promise<{ slug: string }> };

const LATEST = 5;

/** A project's home: its picture, what it is and where it stands, the ways in, what it's part of or made of, and its latest notes. */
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
  const [nav, card] = await Promise.all([getNotesNav(slug), menuProject(project)]);
  // A subproject's notes are on its parent's notes home, filtered to it
  const notes = (nav?.sections.flatMap((s) => s.pages) ?? []).filter((p) => !parent || p.part === slug);
  const notesHref = parent ? `/notes/${parent.slug}?part=${slug}` : `/notes/${slug}`;
  const latest = notes
    .filter((p) => p.publishedAt)
    .sort((a, b) => b.publishedAt!.localeCompare(a.publishedAt!))
    .slice(0, LATEST);

  return (
    <PageLayout hideRelated hideToc>
      <ReportProject card={card} />
      <header className={styles.header}>
        <Title className={styles.title}>{project.title}</Title>
        {project.tagline && <Lead>{project.tagline}</Lead>}
        {(project.stage || parent) && (
          <div className={styles.facts}>
            {project.stage && <StageTag stage={project.stage} />}
            {parent && (
              <span className={styles.partOf}>
                Part of{" "}
                <NextLink href={`/projects/${parent.slug}`} className={styles.link}>
                  {parent.title}
                </NextLink>
              </span>
            )}
          </div>
        )}
        <ProjectLinks project={project} notes={notes.length} notesHref={notesHref} />
      </header>

      {project.thumbnail ? (
        <figure className={styles.figure}>
          <Image
            src={project.thumbnail.url}
            alt={project.thumbnail.alt ?? ""}
            width={project.thumbnail.width ?? 1280}
            height={project.thumbnail.height ?? 800}
            quality={100}
            priority
            sizes="(min-width: 40rem) 36rem, calc(100vw - 2rem)"
            unoptimized={project.thumbnail.url.endsWith(".svg")}
            data-centered={CENTERED.has(project.slug)}
            className={styles.hero}
          />
          {project.description && <figcaption className={styles.caption}>{project.description}</figcaption>}
        </figure>
      ) : (
        project.description && <Paragraph>{project.description}</Paragraph>
      )}

      {subprojects.length > 0 && (
        <section className={styles.section}>
          <H2>Subprojects</H2>
          <ul className={styles.subprojects}>
            {subprojects.map((sub) => (
              <li key={sub.id}>
                <NextLink href={`/projects/${sub.slug}`} className={styles.card}>
                  {sub.thumbnail ? (
                    <Image
                      src={sub.thumbnail.url}
                      alt=""
                      width={480}
                      height={300}
                      sizes="(min-width: 40rem) 20rem, calc(100vw - 2rem)"
                      unoptimized={sub.thumbnail.url.endsWith(".svg")}
                      data-centered={CENTERED.has(sub.slug)}
                      className={styles.cardImage}
                    />
                  ) : (
                    <span className={styles.cardImage} />
                  )}
                  <span className={styles.cardName}>
                    {sub.stage && <StageDot stage={sub.stage} />}
                    {sub.title}
                  </span>
                  {sub.tagline && <span className={styles.cardTagline}>{sub.tagline}</span>}
                </NextLink>
              </li>
            ))}
          </ul>
        </section>
      )}

      {latest.length > 0 && (
        <section className={styles.section}>
          <H2>Latest notes</H2>
          <Table className={styles.notes}>
            <TableBody>
              {latest.map((note) => (
                <TableRow key={note.path}>
                  <TableCell className={styles.noteDate}>
                    <time dateTime={note.publishedAt!}>{formatDate(note.publishedAt!)}</time>
                  </TableCell>
                  <TableCell className={styles.noteCell}>
                    <NextLink href={note.path} className={styles.noteTitle}>
                      {note.title}
                    </NextLink>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      )}
    </PageLayout>
  );
}
