import NextLink from "next/link";
import type { Project } from "@/lib/goatboat";
import type { PartFilter } from "@/lib/parts";
import { cn } from "@/lib/utils";
import styles from "./project-tree.module.css";

const stageLabel = { active: "Active", complete: "Complete", benched: "Benched", shelved: "Shelved" };

/**
 * A project and its subprojects as a small tree of cards that filter the notes below them (and the notes list beside
 * them): the project's card shows all of them, a subproject's only its own. The card showing is outlined in blue.
 * `base` is the notes page the cards filter.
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
  const countOf = (slug: string | null) => filters.find((f) => f.slug === slug)?.count ?? 0;

  return (
    <div className={styles.tree}>
      <Card project={project} href={base} label="All" count={countOf(null)} on={current === null} />
      <ul className={styles.parts}>
        {parts.map((p) => (
          <li key={p.id} className={styles.branch}>
            <Card project={p} href={`${base}?part=${p.slug}`} count={countOf(p.slug)} on={current === p.slug} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** One compact card: the name (or "All"), the stage and the note count. */
function Card({
  project,
  href,
  label,
  count,
  on,
}: {
  project: Project;
  href: string;
  label?: string;
  count: number;
  on: boolean;
}) {
  return (
    <NextLink
      href={href}
      scroll={false}
      aria-current={on ? "true" : undefined}
      title={project.tagline ?? undefined}
      className={cn(styles.card, on && styles.on)}
    >
      <span className={styles.top}>
        <span className={styles.name}>{label ?? project.title}</span>
        <span className={styles.count}>{count}</span>
      </span>
      {!label && project.stage && <span className={styles.stage}>{stageLabel[project.stage]}</span>}
      {label === "All" && <span className={styles.stage}>{project.title}</span>}
    </NextLink>
  );
}
