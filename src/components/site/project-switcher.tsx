"use client";

import NextLink from "next/link";
import { ChevronsUpDownIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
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

const ALL_NOTES: SwitcherOption = { title: "All notes", path: "/notes" };

/**
 * The notes sidebar's header: what you're reading (a project, or every note) with up-and-down chevrons, opening a menu
 * of every note collection to jump to: all notes, then each project with notes and its subprojects. `current` is the
 * path of the project you're in; it, or the subproject being shown, is bold and blue in the menu. Null when it isn't
 * one of them (an unfiled note, the 404). `size="heading"` sets it as a panel's title.
 */
export function ProjectSwitcher({
  label,
  current,
  projects,
  nav,
  size = "sidebar",
}: SwitcherProps & { size?: "sidebar" | "heading" }) {
  const part = useShownPart(nav);
  const selected = part && current ? `${current}?part=${part}` : current;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<button type="button" className={cn(styles.trigger, size === "heading" && styles.heading)} />}
      >
        <span className={styles.label}>{label}</span>
        <ChevronsUpDownIcon aria-hidden="true" className={styles.chevrons} />
      </DropdownMenuTrigger>
      <DropdownMenuContent className={styles.menu}>
        <Option option={ALL_NOTES} selected={selected} />
        {projects.length > 0 && <DropdownMenuSeparator />}
        {projects.map((option) => [
          <Option key={option.path} option={option} selected={selected} />,
          ...(option.parts ?? []).map((sub) => <Option key={sub.path} option={sub} selected={selected} sub />),
        ])}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Option({ option, selected, sub }: { option: SwitcherOption; selected: string | null; sub?: boolean }) {
  const on = option.path === selected;
  return (
    <DropdownMenuItem
      render={<NextLink href={option.path} aria-current={on ? "page" : undefined} />}
      inset={sub}
      className={cn(styles.item, on && styles.selected)}
    >
      <span className={styles.itemLabel}>{option.title}</span>
    </DropdownMenuItem>
  );
}
