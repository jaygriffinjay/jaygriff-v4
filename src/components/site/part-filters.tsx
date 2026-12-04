"use client";

import NextLink from "next/link";
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { PartFilter } from "@/lib/parts";
import { cn } from "@/lib/utils";
import styles from "./part-filters.module.css";

/**
 * A project's subproject filter as one bar: the part showing (All, Shared or a subproject) with its note count, opening
 * a menu of the others. With `base`, each choice is a link that keeps the choice in the URL; without, `onPick` sets it.
 */
export function PartFilters({
  filters,
  current,
  base,
  onPick,
  className,
}: {
  filters: PartFilter[];
  current: string | null;
  base?: string;
  onPick?: (slug: string | null) => void;
  className?: string;
}) {
  const shown = filters.find((f) => f.slug === current) ?? filters[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<button type="button" className={cn(styles.trigger, className)} />}
        aria-label={`Showing ${shown.label} notes. Change`}
      >
        <span className={styles.label}>{shown.label}</span>
        <span className={styles.count}>{shown.count}</span>
        <ChevronsUpDownIcon aria-hidden="true" className={styles.chevrons} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className={styles.menu}>
        {filters.map((f) => {
          const selected = f.slug === shown.slug;
          const body = (
            <>
              <span className={styles.itemLabel}>{f.label}</span>
              <span className={styles.count}>{f.count}</span>
              {selected && <CheckIcon aria-hidden="true" className={styles.check} />}
            </>
          );
          return base ? (
            <DropdownMenuItem
              key={f.label}
              render={<NextLink href={f.slug ? `${base}?part=${f.slug}` : base} scroll={false} />}
              className={cn(styles.item, selected && styles.selected)}
            >
              {body}
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              key={f.label}
              onClick={() => onPick?.(f.slug)}
              className={cn(styles.item, selected && styles.selected)}
            >
              {body}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
