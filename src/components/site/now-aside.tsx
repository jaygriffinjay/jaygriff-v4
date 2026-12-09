import Image from "next/image";
import NextLink from "next/link";
import { formatDate } from "@/lib/dates";
import { getNotesNav, listProjects, type Project } from "@/lib/goatboat";
import { visibleProjects } from "@/lib/page-meta";
import { AsidePanel } from "./aside-panel";
import { StageDot } from "./project-stage";
import { CENTERED } from "./project-entry";
import styles from "./now-aside.module.css";

// How many of each project's newest notes its panel lists
const RECENT = 3;

/** What I'm working on now: the first three active top-level projects, with their thumbnails. Nothing if goatboat fails. */
export async function NowAside() {
  const all = await listProjects().catch(() => []);
  const allActive = visibleProjects(all).filter((p) => !p.parentId && p.stage === "active");
  const active = allActive.slice(0, 3);
  if (!active.length) return null;

  return (
    <section aria-labelledby="now-heading" className={styles.box}>
      {/* The heading with the chip opposite it above the feed; beside the feed the chip moves to the bottom right */}
      <div className={styles.header}>
        <h2 id="now-heading" className={styles.heading}>
          Some things I'm working on...
        </h2>
        <AsidePanel label="Latest work" title="What I'm working on" subtitle="Every active project, with its newest notes" className={styles.more}>
          <ActiveProjects projects={allActive} />
        </AsidePanel>
      </div>
      <ul className={styles.list}>
        {active.map((project) => (
            <li key={project.id} className={styles.project}>
              {/* The name below links to the page too, so the picture's link stays out of the tab order */}
              <NextLink href={`/projects/${project.slug}`} tabIndex={-1} aria-hidden="true" className={styles.thumbLink}>
                {project.thumbnail ? (
                  <Image
                    src={project.thumbnail.url}
                    alt=""
                    width={320}
                    height={200}
                    sizes="(min-width: 56rem) 7rem, 33vw"
                    unoptimized={project.thumbnail.url.endsWith(".svg")}
                    data-centered={CENTERED.has(project.slug)}
                    className={styles.thumb}
                  />
                ) : (
                  <span className={styles.thumb} />
                )}
              </NextLink>
              <span className={styles.nameRow}>
                <StageDot stage="active" />
                <NextLink href={`/projects/${project.slug}`} className={styles.name}>
                  {project.title}
                </NextLink>
              </span>
            </li>
        ))}
      </ul>
    </section>
  );
}

/** What Latest work opens: every active project, its line, and its newest notes, each a link; then all projects. A
 * project's notes come from its notes nav, newest first by when they were published. */
async function ActiveProjects({ projects }: { projects: Project[] }) {
  const navs = await Promise.all(projects.map((p) => getNotesNav(p.slug).catch(() => null)));
  return (
    <div className={styles.panel}>
      <ul className={styles.panelProjects}>
        {projects.map((project, i) => {
          const recent = (navs[i]?.sections ?? [])
            .flatMap((s) => s.pages)
            .filter((page) => page.publishedAt)
            .sort((a, b) => b.publishedAt!.localeCompare(a.publishedAt!))
            .slice(0, RECENT);
          return (
            <li key={project.id} className={styles.panelProject}>
              <span className={styles.panelNameRow}>
                <StageDot stage="active" />
                <NextLink href={`/projects/${project.slug}`} className={styles.panelName}>
                  {project.title}
                </NextLink>
              </span>
              {project.tagline && <p className={styles.panelTagline}>{project.tagline}</p>}
              {recent.length > 0 && (
                <ul className={styles.notes}>
                  {recent.map((page) => (
                    <li key={page.path} className={styles.note}>
                      <NextLink href={page.path} className={styles.noteLink}>
                        {page.title}
                      </NextLink>
                      <span className={styles.noteDate}>{formatDate(page.publishedAt!)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
      <NextLink href="/projects" className={styles.panelAll}>
        All projects, active or not
      </NextLink>
    </div>
  );
}
