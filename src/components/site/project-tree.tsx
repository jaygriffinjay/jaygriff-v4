import Image from "next/image";
import NextLink from "next/link";
import type { Project } from "@/lib/goatboat";
import type { PartFilter } from "@/lib/parts";
import { cn } from "@/lib/utils";
import styles from "./project-tree.module.css";

const stageLabel = { active: "Active", complete: "Complete", benched: "Benched", shelved: "Shelved" };

/**
 * A project and its subprojects as a small tree of cards: the project on top, a line down to each subproject. Each
 * card is a filter of the notes below it: the project's shows all of them, a subproject's only its own. The one
 * showing is outlined in blue. `base` is the notes page the cards filter.
 */
export function ProjectTree({
  project,
  parts,
  filters,
  current,
  base,
}: {
  project: Project;
  parts: Project[];
  filters: PartFilter[];
  current: string | null;
  base: string;
}) {
  const countOf = (slug: string | null) => filters.find((f) => f.slug === slug)?.count;
  const shared = countOf(project.slug);

  return (
    <div className={styles.tree}>
      <Card project={project} href={base} count={countOf(null)} countLabel="notes in all" on={current === null}>
        {shared ? (
          <NextLink
            href={`${base}?part=${project.slug}`}
            scroll={false}
            className={cn(styles.shared, current === project.slug && styles.sharedOn)}
          >
            Shared · {shared}
          </NextLink>
        ) : null}
      </Card>
      <ul className={styles.parts}>
        {parts.map((p) => (
          <li key={p.id} className={styles.branch}>
            <Card
              project={p}
              href={`${base}?part=${p.slug}`}
              count={countOf(p.slug) ?? 0}
              countLabel="notes"
              on={current === p.slug}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** One project as a card: picture, name and stage, tagline, links and note count. The name's link covers the card. */
function Card({
  project,
  href,
  count,
  countLabel,
  on,
  children,
}: {
  project: Project;
  href: string;
  count?: number;
  countLabel: string;
  on: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className={cn(styles.card, on && styles.on)}>
      {project.thumbnail && (
        <Image
          src={project.thumbnail.url}
          alt=""
          width={project.thumbnail.width ?? 480}
          height={project.thumbnail.height ?? 300}
          sizes="16rem"
          unoptimized={project.thumbnail.url.endsWith(".svg")}
          className={styles.thumb}
        />
      )}
      <div className={styles.head}>
        <NextLink href={href} scroll={false} aria-current={on ? "true" : undefined} className={styles.name}>
          {project.title}
        </NextLink>
        {project.stage && <span className={styles.stage}>{stageLabel[project.stage]}</span>}
      </div>
      {project.tagline && <p className={styles.tagline}>{project.tagline}</p>}
      <div className={styles.meta}>
        {count !== undefined && (
          <span>
            {count} {countLabel}
          </span>
        )}
        {project.repos?.map((repo) => (
          <a key={repo} href={repo} className={styles.link}>
            Repo
          </a>
        ))}
        {children}
      </div>
    </div>
  );
}
