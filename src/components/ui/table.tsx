"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

/**
 * `columns` sizes the table on a curve instead of across the whole column: at least 10rem per column (so two short
 * columns aren't crammed together), at most the column, and wider than its minimum when its content needs it. Without
 * it, the table spans the column.
 */
function Table({
  className,
  columns,
  style,
  ...props
}: React.ComponentProps<"table"> & { columns?: number }) {
  return (
    <div
      data-slot="table-container"
      // on a phone, in page content, the scrolling frame runs edge to edge while the table keeps to the column
      // (content.css)
      data-bleed="padded"
      className="scrollbar-blue relative w-full overflow-x-auto overscroll-x-none"
    >
      <table
        data-slot="table"
        className={cn(
          // in a figure, a table narrower than the column is centred, under its title and over its caption
          "caption-bottom text-sm in-[figure]:mx-auto",
          columns
            ? "w-auto min-w-[min(100%,calc(var(--table-columns)*10rem))]"
            : "w-full",
          className
        )}
        style={
          columns
            ? ({ ...style, "--table-columns": columns } as React.CSSProperties)
            : style
        }
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("bg-muted [&_tr]:border-b", className)}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "border-t border-separator bg-muted/50 font-medium [&>tr]:last:border-b-0",
        className
      )}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b border-separator hover:bg-muted has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted",
        className
      )}
      {...props}
    />
  )
}

/** A column's alignment, set on each of its cells, header included. */
type CellAlign = "left" | "center" | "right"

// A right-aligned column is usually numbers: every digit the same width, so they line up
const alignClass: Record<CellAlign, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right tabular-nums",
}

function TableHead({
  className,
  align,
  ...props
}: Omit<React.ComponentProps<"th">, "align"> & { align?: CellAlign }) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-10 px-3 text-left align-middle font-medium whitespace-nowrap text-heading [&:has([role=checkbox])]:pr-0",
        align && alignClass[align],
        className
      )}
      {...props}
    />
  )
}

function TableCell({
  className,
  align,
  ...props
}: Omit<React.ComponentProps<"td">, "align"> & { align?: CellAlign }) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "h-9 px-3 py-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0",
        align && alignClass[align],
        className
      )}
      {...props}
    />
  )
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-4 text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export type { CellAlign }
export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
