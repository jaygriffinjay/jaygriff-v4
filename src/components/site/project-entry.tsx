import { CornerDownRightIcon } from "lucide-react";
import Image from "next/image";
import NextLink from "next/link";
import { H2, Paragraph } from "@/components/typography";
import type { Project } from "@/lib/goatboat";
import { ProjectLinks } from "./project-links";
import { StageDot } from "./project-stage";
import styles from "./project-entry.module.css";

/** Projects whose thumbnail is a logo, kept centred rather than cropped from the top. */
export const CENTERED = new Set(["jaygriff-v2", "jaygriff-v3", "goatboat"]);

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
        <ProjectLinks project={project} notes={notes} className={styles.meta} />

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