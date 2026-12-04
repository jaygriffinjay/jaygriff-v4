// goatboat: 0322d4be-659c-4b3f-b219-b8d2e754134f
import { Lead } from "@/components/typography";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { ProjectEntry } from "@/components/site/project-entry";
import { StageKey } from "@/components/site/project-stage";
import { listNotes, listProjects, type Project } from "@/lib/goatboat";
import { visibleProjects } from "@/lib/page-meta";
import styles from "./page.module.css";

// A project with no stage set goes last
const STAGE_ORDER = ["active", "complete", "benched", "shelved", "none"];

/** My projects by stage, active first, in the order set in goatboat within each, with their subprojects. Drafts show only in local dev. */
export default async function ProjectsPage() {
  const [all, notes] = await Promise.all([listProjects(), listNotes()]);
  const shown = visibleProjects(all);
  const rank = (p: Project) => STAGE_ORDER.indexOf(p.stage ?? "none");
  const projects = shown.filter((p) => !p.parentId).sort((a, b) => rank(a) - rank(b));
  const subprojectsOf = (id: string) => shown.filter((p) => p.parentId === id);
  // Counted from the notes themselves, so a note counts whether or not it sits in a section
  const noteCounts = new Map<string, number>();
  for (const note of notes) {
    if (note.project) noteCounts.set(note.project.slug, (noteCounts.get(note.project.slug) ?? 0) + 1);
  }
  // A project's notes home shows its subprojects' notes too, so they count toward it
  const notesFor = (project: (typeof all)[number]) =>
    [project, ...subprojectsOf(project.id)].reduce((sum, p) => sum + (noteCounts.get(p.slug) ?? 0), 0);

  return (
    <PageLayout hideRelated>
      <PageHeader />
      <StageKey />
      {projects.length ? (
        <ul className={styles.list}>
          {projects.map((project) => (
            <ProjectEntry
              key={project.id}
              project={project}
              notes={notesFor(project)}
              subprojects={subprojectsOf(project.id)}
            />
          ))}
        </ul>
      ) : (
        <Lead className={styles.empty}>Nothing here yet.</Lead>
      )}
    </PageLayout>
  );
}
