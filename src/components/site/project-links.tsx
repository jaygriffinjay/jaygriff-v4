import { ExternalLink, GlobeIcon, NotebookTextIcon } from "lucide-react";
import NextLink from "next/link";
import type { Project } from "@/lib/goatboat";
import { cn } from "@/lib/utils";
import styles from "./project-links.module.css";

// "Source" when there's one repository; with several, each by its name
const repoLabel = (href: string, count: number) =>
  count === 1 ? "Source" : (new URL(href).pathname.split("/")[2] ?? href);

/**
 * A project's ways in, on one wrapping row: Visit, Source and Notes as bars, then Demo and Video as plain links.
 * Nothing when it has none of them.
 */
export function ProjectLinks({
  project,
  notes = 0,
  notesHref = `/notes/${project.slug}`,
  className,
}: {
  project: Project;
  /** How many notes it has; no Notes bar without any */
  notes?: number;
  notesHref?: string;
  className?: string;
}) {
  const links = [
    { label: "Demo", href: project.demoUrl !== project.appHref ? project.demoUrl : null },
    { label: "Video", href: project.videoUrl },
  ].filter((link): link is { label: string; href: string } => !!link.href);
  const visit = project.appHref;
  const repos = project.repos ?? [];
  if (!visit && !links.length && !repos.length && notes === 0) return null;

  return (
    <div className={cn(styles.row, className)}>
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
        <NextLink href={notesHref} className={styles.badge}>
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
  );
}
