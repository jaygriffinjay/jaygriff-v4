"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { ChevronsUpDownIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useShownPart } from "@/hooks/use-shown-part";
import type { NotesNav } from "@/lib/goatboat";
import { cn } from "@/lib/utils";
import styles from "./project-switcher.module.css";

/** A project's notes, with its subprojects' filtered views under it. */
export type SwitcherOption = { title: string; path: string; parts?: SwitcherOption[] };
export type SwitcherProps = {
  label: string;
  current: string | null;
  projects: SwitcherOption[];
  /** The notes you're in, to tell which subproject is shown. */
  nav: NotesNav | null;
};

// Every note, first under the menu's Projects heading
const ALL_NOTES: SwitcherOption = { title: "All", path: "/notes" };

/** What you're reading, by name, and the path of its option in the menu. */
function useWhereYouAre({ label, current, projects, nav }: SwitcherProps) {
  const pathname = usePathname();
  const part = useShownPart(nav);
  const selected = part && current ? `${current}?part=${part}` : current;
  // On a note in a subproject, the subproject is what you're in, so it's the name. On the project's notes home, the
  // project is, even filtered to a subproject: that page is the whole project's
  const shown =
    part && current && pathname !== current
      ? projects.flatMap((o) => o.parts ?? []).find((p) => p.path === selected)
      : undefined;
  return { name: shown?.title ?? label, selected };
}

/** The name the switcher shows, alone, for the button that stands in for the sidebar (NotesBar). */
export function WhereYouAre(props: SwitcherProps) {
  return useWhereYouAre(props).name;
}

/**
 * The notes sidebar's header: what you're reading (a project, a subproject on one of its notes, or every note) with up-and-down chevrons, opening a menu
 * of every note collection to jump to: all notes, then each project with notes and its subprojects. `current` is the
 * path of the project you're in; it, or the subproject being shown, is bold and blue in the menu. Null when it isn't
 * one of them (an unfiled note, the 404). `size="heading"` sets it as a panel's title, only as wide as the name;
 * `size="wide"` sets it as a modal's title across the whole header, so its menu opens as wide.
 */
export function ProjectSwitcher({ size = "sidebar", ...props }: SwitcherProps & { size?: "sidebar" | "heading" | "wide" }) {
  const { projects } = props;
  const { name, selected } = useWhereYouAre(props);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<button type="button" className={cn(styles.trigger, size === "heading" && styles.heading, size === "wide" && styles.wide)} />}
      >
        <span className={styles.label}>{name}</span>
        <ChevronsUpDownIcon aria-hidden="true" className={styles.chevrons} />
      </DropdownMenuTrigger>
      <DropdownMenuContent className={styles.menu}>
        {/* A Projects heading, then All and every project under it, with a line down their left as in the notes list;
            subprojects hang off it with lines of their own */}
        <DropdownMenuGroup>
          <DropdownMenuLabel className={cn(styles.menuHeading, size === "wide" && styles.menuHeadingWide)}>
            Projects
          </DropdownMenuLabel>
          <div className={styles.projects}>
            <Option option={ALL_NOTES} selected={selected} wide={size === "wide"} />
            {projects.map((option) => [
              <Option key={option.path} option={option} selected={selected} wide={size === "wide"} />,
              ...(option.parts ?? []).map((sub) => (
                <Option key={sub.path} option={sub} selected={selected} sub wide={size === "wide"} />
              )),
            ])}
          </div>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** One collection in the menu; `wide` (the modal's switcher) sets it at body size, with room to match. */
function Option({
  option,
  selected,
  sub,
  wide,
}: {
  option: SwitcherOption;
  selected: string | null;
  sub?: boolean;
  wide?: boolean;
}) {
  const on = option.path === selected;
  return (
    <DropdownMenuItem
      render={<NextLink href={option.path} aria-current={on ? "page" : undefined} />}
      inset={sub}
      variant="row"
      className={cn(styles.item, sub && styles.itemSub, wide && styles.itemWide, on && styles.selected)}
    >
      <span className={styles.itemLabel}>{option.title}</span>
    </DropdownMenuItem>
  );
}
