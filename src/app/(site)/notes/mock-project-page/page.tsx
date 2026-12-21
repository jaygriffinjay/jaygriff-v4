// goatboat: 6a67fe51-8c5e-4bb7-8f8a-f4b1a98db465
import Image from "next/image";
import NextLink from "next/link";
import { notFound } from "next/navigation";
import { H3, Lead, Muted, Paragraph, Title } from "@/components/typography";
import { NoteCards } from "@/components/site/note-cards";
import { PageLayout } from "@/components/site/page-layout";
import { PageTabs, type PageTab } from "@/components/site/page-tabs";
import { PostFeed } from "@/components/site/post-feed";
import { CENTERED } from "@/components/site/project-entry";
import { ProjectLinks } from "@/components/site/project-links";
import { StageDot, StageTag } from "@/components/site/project-stage";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/dates";
import { Releases } from "@/components/site/work-parts";
import {
  getHomeFeed,
  getNotesNav,
  listProjects,
  type ContentItem,
  type NotesPage,
  type Project,
} from "@/lib/goatboat";
import { cardOf } from "@/lib/mock-content";
import { commentsFor, phosphenePosts, RELEASES } from "@/lib/mock-phosphene";
import { visibleProjects } from "@/lib/page-meta";
import styles from "./page.module.css";

// A mock: Phosphene's project page as it is (/projects/phosphene, from src/app/(site)/projects/[slug]), with
// everything under its picture as tabs: the discussion (its posts, releases among them, each with its comments), its
// stuff, its releases (the release posts alone, with their notes),
// its issues and its other notes (the header's Notes chip, opened here rather than in the notes home), its
// subprojects where it has some, and what's related. The real parts are the real page's, so the two compare one to one; the new parts are marked below. Posts
// and comments are made up (src/lib/mock-phosphene.ts).

const SLUG = "phosphene";

export default async function MockProjectPage() {
  const all = await listProjects();
  const project = all.find((p) => p.slug === SLUG);
  if (!project) notFound();
  const shown = visibleProjects(all);
  const parent = shown.find((p) => p.id === project.parentId);
  const subprojects = shown.filter((p) => p.parentId === project.id);
  const nav = await getNotesNav(SLUG);
  const notesHref = parent ? `/notes/${parent.slug}?part=${SLUG}` : `/notes/${SLUG}`;
  // new: every note, newest first, the issues apart from the rest: each kept to its own tab, so it doesn't matter how
  // many there are
  const notesIn = (issues: boolean) =>
    (nav?.sections ?? [])
      .filter((s) => (s.slug === "issues") === issues)
      .flatMap((s) => s.pages)
      .filter((p) => (!parent || p.part === SLUG) && p.publishedAt)
      .sort((a, b) => b.publishedAt!.localeCompare(a.publishedAt!));
  const issues = notesIn(true);
  const notes = notesIn(false);

  // new: the project's works and posts, and the projects it shares works with
  const { items } = await getHomeFeed(400, "latest", "all").catch(() => ({ items: [] as ContentItem[] }));
  const { gem, projectPosts } = phosphenePosts(items);
  const projectOf = (slug: string) => items.find((i) => i.projectCard && i.path.split("/").at(-1) === slug);
  const related = [projectOf("gems"), projectOf("templates")].filter((i): i is ContentItem => !!i);

  // new: the tabs, the discussion first; a tab with nothing in it isn't shown
  const candidates: (PageTab | false | undefined)[] = [
    {
      id: "discussion",
      label: "Discussion",
      children: <PostFeed items={projectPosts} commentsFor={commentsFor} compact threaded />,
    },
    // what it holds, each once, posted or not
    gem && {
      id: "stuff",
      label: "Stuff",
      children: <NoteCards pages={[cardOf(gem)]} columns={3} />,
    },
    {
      id: "releases",
      label: "Releases",
      children: <Releases name={project.title} releases={RELEASES} />,
    },
    issues.length > 0 && {
      id: "issues",
      label: `Issues ${issues.length}`,
      children: <NotesTable notes={issues} notesHref={notesHref} />,
    },
    notes.length > 0 && {
      id: "notes",
      label: `Notes ${notes.length}`,
      children: <NotesTable notes={notes} notesHref={notesHref} />,
    },
    subprojects.length > 0 && {
      id: "subprojects",
      label: "Subprojects",
      children: <Subprojects subprojects={subprojects} />,
    },
    related.length > 0 && {
      id: "related",
      label: "Related",
      children: (
        <>
          <H3>Projects it shares works with</H3>
          <Muted>Gems holds the Phosphene gem; Templates' badges are drawn with it.</Muted>
          <NoteCards pages={related.map(cardOf)} columns={3} />
        </>
      ),
    },
  ];
  const tabs = candidates.filter((tab): tab is PageTab => !!tab);

  return (
    <PageLayout hideRelated hideToc siteFrame>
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
        {/* new: no Notes chip; its notes are a tab here */}
        <ProjectLinks project={project} />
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

      {/* new: everything under the picture, as tabs, each the whole of the page below it */}
      <PageTabs tabs={tabs} className={styles.tabs} />
    </PageLayout>
  );
}

/** Notes as the real page's table of its latest: the day, then the title; then the way to them in the notes home. */
function NotesTable({ notes, notesHref }: { notes: NotesPage[]; notesHref: string }) {
  return (
    <>
      <Table>
        <TableBody>
          {notes.map((note) => (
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
      <NextLink href={notesHref} className={styles.allNotes}>
        Its notes, by section, in the notes home
      </NextLink>
    </>
  );
}

/** The real page's subprojects, as cards, as there. */
function Subprojects({ subprojects }: { subprojects: Project[] }) {
  return (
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
  );
}
