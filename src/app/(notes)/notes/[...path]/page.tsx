import { ContentPage } from "@/components/site/content-page";
import { ProjectNotes } from "@/components/site/project-notes";
import { listProjects } from "@/lib/goatboat";

type Props = { params: Promise<{ path: string[] }>; searchParams: Promise<{ part?: string }> };

// /notes/<project> is that project's notes home; anything else is a note from goatboat with no code page, whose
// project comes from its row, not its URL. goatboat keeps project slugs and note slugs from clashing
export default async function Page({ params, searchParams }: Props) {
  const { path } = await params;
  if (path.length === 1) {
    const all = await listProjects();
    const project = all.find((p) => p.slug === path[0]);
    if (project) return <ProjectNotes project={project} all={all} asked={(await searchParams).part} />;
  }
  return <ContentPage path={`/notes/${path.join("/")}`} />;
}
