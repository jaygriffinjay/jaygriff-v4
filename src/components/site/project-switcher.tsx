"use client";

import NextLink from "next/link";
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import styles from "./project-switcher.module.css";

export type SwitcherOption = { title: string; path: string };

/**
 * The notes sidebar's header: what you're reading (a project, or every note) with up-and-down chevrons, opening a menu
 * of every note collection to jump to: all notes, then each project with notes. `current` is the path of the one you're
 * in, checked in the menu; null when it isn't one of them (an unfiled note, the 404).
 */
export function ProjectSwitcher({
  label,
  current,
  projects,
}: {
  label: string;
  current: string | null;
  projects: SwitcherOption[];
}) {
  const options: SwitcherOption[] = [{ title: "All notes", path: "/notes" }];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<button type="button" className={styles.trigger} />}>
        <span className={styles.label}>{label}</span>
        <ChevronsUpDownIcon aria-hidden="true" className={styles.chevrons} />
      </DropdownMenuTrigger>
      <DropdownMenuContent className={styles.menu}>
        {options.map((option) => (
          <Option key={option.path} option={option} current={current} />
        ))}
        {projects.length > 0 && <DropdownMenuSeparator />}
        {projects.map((option) => (
          <Option key={option.path} option={option} current={current} />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Option({ option, current }: { option: SwitcherOption; current: string | null }) {
  const selected = option.path === current;
  return (
    <DropdownMenuItem
      render={<NextLink href={option.path} aria-current={selected ? "page" : undefined} />}
      className={cn(styles.item, selected && styles.selected)}
    >
      <span className={styles.itemLabel}>{option.title}</span>
      {selected && <CheckIcon aria-hidden="true" className={styles.check} />}
    </DropdownMenuItem>
  );
}
