"use client";

import { usePathname, useSearchParams } from "next/navigation";
import type { NotesNav } from "@/lib/goatboat";
import { partFilters, subprojectOf } from "@/lib/parts";

/**
 * The subproject whose notes are being shown, or null for all of them (or a project without subprojects). On the
 * project's notes home it's the one `?part` asks for; on a note, the one that note is in.
 */
export function useShownPart(nav: NotesNav | null) {
  const pathname = usePathname();
  const asked = useSearchParams().get("part");
  if (!nav) return null;
  const filters = partFilters(nav);
  if (!filters.length) return null;
  if (pathname === `/notes/${nav.project.slug}`) return filters.find((f) => f.slug === asked)?.slug ?? null;
  const page = nav.sections.flatMap((s) => s.pages).find((p) => p.path === pathname);
  return subprojectOf(nav, page?.part ?? nav.focus ?? undefined);
}
