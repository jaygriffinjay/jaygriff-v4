import { permanentRedirect } from "next/navigation";
import { getContentByPath, listProjects } from "@/lib/goatboat";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ part?: string }> };

// Project notes moved to /notes/<slug>; a renamed project's old address first finds its new slug
export default async function OldProjectNotes({ params, searchParams }: Props) {
  const { slug } = await params;
  const { part } = await searchParams;
  const query = part ? `?part=${encodeURIComponent(part)}` : "";
  if ((await listProjects()).some((p) => p.slug === slug)) permanentRedirect(`/notes/${slug}${query}`);
  const moved = await getContentByPath(`/projects/${slug}/notes`);
  const to = moved && "redirectTo" in moved ? moved.redirectTo.match(/^\/projects\/([^/]+)/)?.[1] : undefined;
  permanentRedirect(`/notes/${to ?? slug}${query}`);
}
