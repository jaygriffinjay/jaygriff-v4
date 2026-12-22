// goatboat: b455ec91-16d1-41f1-a222-a7097ea66c25
import { ReportNotes } from "@/components/site/mobile-menu";
import { NotesTable, type NotesRow } from "@/components/site/notes-table";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { listNotes } from "@/lib/goatboat";
import { getNotesIndexNav, getNotesSwitcher } from "@/lib/notes";

/**
 * Every note as one table to search, filter and sort. Any page under a notes path counts, with or without a project or
 * section. A site page, like the other main sections; the notes under it have the documentation layout.
 */
export default async function NotesPage() {
  const [notes, nav, projects] = await Promise.all([listNotes(), getNotesIndexNav(), getNotesSwitcher()]);
  const rows: NotesRow[] = notes.map((note) => ({
    path: note.path,
    title: note.title,
    description: note.description,
    tags: (note.tags ?? []).join(" "),
    code: note.source === "approute",
    project: note.project?.title ?? "",
    projectSlug: note.project?.slug ?? "",
    section: note.section?.title ?? "",
    publishedAt: note.publishedAt ?? "",
    updatedAt: note.updatedAt,
  }));

  return (
    <PageLayout hideRelated hideToc>
      {/* the phone menu gets a button listing the projects */}
      {nav && <ReportNotes nav={nav} switcher={{ label: "All notes", current: "/notes", projects, nav }} />}
      <PageHeader />
      <NotesTable rows={rows} />
    </PageLayout>
  );
}
