import { CornerDownRightIcon, ExternalLink, GlobeIcon, NotebookTextIcon } from "lucide-react";
import Image from "next/image";
import NextLink from "next/link";
import { H2, Paragraph } from "@/components/typography";
import type { Project } from "@/lib/goatboat";
import { StageDot } from "./project-stage";
import styles from "./project-entry.module.css";

/** Projects whose thumbnail is a logo, kept centred rather than cropped from the top. */
export const CENTERED = new Set(["jaygriff-v2", "jaygriff-v3", "goatboat"]);

// "Source" when there's one repository; with several, each by its name
const repoLabel = (href: string, count: number) =>
  count === 1 ? "Source" : (new URL(href).pathname.split("/")[2] ?? href);

export function ProjectEntry({
  project,
  notes = 0,
  subprojects = [],
}: {
  project: Project;
  notes?: number;
  /** Shown under the project, each branching off it */
  subprojects?: Project[];
}) {
  const links = [
    { label: "Demo", href: project.demoUrl !== project.appHref ? project.demoUrl : null },
    { label: "Video", href: project.videoUrl },
  ].filter((link): link is { label: string; href: string } => !!link.href);
  const visit = project.appHref;
  const repos = project.repos ?? [];
  // The fuller of the two: the description when there is one, else the tagline
  const summary = project.description ?? project.tagline;

  return (
    <li className={styles.item}>
      <NextLink href={`/projects/${project.slug}`} className={styles.thumb} tabIndex={-1} aria-hidden="true">
        {project.thumbnail ? (
          <Image
            src={project.thumbnail.url}
            alt=""
            width={480}
            height={300}
            quality={100}
            sizes="(min-width: 40rem) 12rem, calc(100vw - 2rem)"
            unoptimized={project.thumbnail.url.endsWith(".svg")}
            data-centered={CENTERED.has(project.slug)}
            className={styles.image}
          />
        ) : (
          <span className={styles.noImage} />
        )}
      </NextLink>
      <div className={styles.body}>
        <H2 className={styles.name}>
          <NextLink href={`/projects/${project.slug}`} className={styles.nameLink}>
            {project.title}
          </NextLink>
          {project.stage && <StageDot stage={project.stage} className={styles.stage} />}
        </H2>
        {summary && <Paragraph>{summary}</Paragraph>}

        {(visit || links.length > 0 || repos.length > 0 || notes > 0) && (
          <div className={styles.meta}>
            {visit &&
              (visit.startsWith("/") ? (
                <NextLink href={visit} className={styles.badge}>
                  <GlobeIcon aria-hidden="true" className={styles.badgeIcon} />
                  Visit
                </NextLink>
              ) : (
                <a href={visit} className={styles.badge}>
                  <GlobeIcon aria-hidden="true" className={styles.badgeIcon} />
                  Visit
                </a>
              ))}
            {repos.map((href) => (
              <a key={href} href={href} className={styles.badge}>
                {/* eslint-disable-next-line @next/next/no-img-element -- a tiny static logo, as on my-stack */}
                <img src="/tool-logos/github.svg" alt="" className={styles.githubLogo} />
                {repoLabel(href, repos.length)}
              </a>
            ))}
            {notes > 0 && (
              <NextLink href={`/notes/${project.slug}`} className={styles.badge}>
                <NotebookTextIcon aria-hidden="true" className={styles.badgeIcon} />
                Notes
                <span className={styles.notesCount}>{notes}</span>
              </NextLink>
            )}
            {links.map((link) => (
              <a key={link.label} href={link.href} className={styles.link}>
                {link.label}
                <ExternalLink aria-hidden="true" className={styles.linkIcon} />
              </a>
            ))}
          </div>
        )}

        {subprojects.length > 0 && (
          <ul className={styles.subprojects}>
            {subprojects.map((sub) => (
              <li key={sub.id} className={styles.subproject}>
                <CornerDownRightIcon aria-hidden="true" className={styles.branch} />
                <NextLink href={`/projects/${sub.slug}`} className={styles.subprojectLink}>
                  {sub.title}
                </NextLink>
                {sub.tagline && <span className={styles.subprojectTagline}>{sub.tagline}</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}