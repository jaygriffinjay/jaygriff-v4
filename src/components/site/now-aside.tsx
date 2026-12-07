import Image from "next/image";
import NextLink from "next/link";
import { listProjects } from "@/lib/goatboat";
import { visibleProjects } from "@/lib/page-meta";
import { StageDot } from "./project-stage";
import { CENTERED } from "./project-entry";
import styles from "./now-aside.module.css";

/** What I'm working on now: the first three active top-level projects, with their thumbnails. Nothing if goatboat fails. */
export async function NowAside() {
  const all = await listProjects().catch(() => []);
  const active = visibleProjects(all).filter((p) => !p.parentId && p.stage === "active").slice(0, 3);
  if (!active.length) return null;

  return (
    <section aria-labelledby="now-heading" className={styles.box}>
      <h2 id="now-heading" className={styles.heading}>
        Some things I'm working on...
      </h2>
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
                    sizes="(min-width: 56rem) 7rem, 12rem"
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
      <NextLink href="/projects" className={styles.all}>
        All projects →
      </NextLink>
    </section>
  );
}
