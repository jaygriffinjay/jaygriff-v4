You are an AI assistant helping build a modern full-stack web application. Follow these rules strictly.

## Stack

- **Framework**: Next.js 16 (App Router, Server Components by default)
- **Styling**: Tailwind CSS v4 (`@theme inline` config in globals.css)
- **Components**: shadcn/ui (Base UI, Rhea style) + custom typography components
- **Theming**: One theme, defined in `:root` in globals.css. The site is dark-toned (navy + blue), but there are no light/dark modes and no theme switcher.
- **Colors**: oklch color space, single palette of CSS variables in `:root`
- **Utilities**: `cn()` from `@/lib/utils` (clsx + tailwind-merge)

## Golden Rules

1. **Never invent — assemble.** Use existing components from `@/components/typography` and `@/components/ui/`. Inspect their exports and source files before creating anything new.
2. **No inline styling in JSX.** No `style={{}}` and no Tailwind class strings in `className`; styles live in a co-located CSS module (see `.github/instructions/`). Exceptions: shadcn files in `src/components/ui/` keep their Tailwind classes inline, and `style` may set CSS custom properties to pass a runtime value (from data or measurement) to the module, which does the styling with `var()`.
3. **Use `cn()` for all dynamic class logic.** Never concatenate class strings manually.
4. **All components accept `className`.** Callers override defaults by passing a class from their own CSS module.
5. **Server Components by default.** Only add `"use client"` when the component needs browser APIs, state, or event handlers.
6. **Use the typography system for text.** Use `<H1>`, `<Paragraph>`, `<Bold>`, etc. from `@/components/typography` instead of raw text tags.
7. **Links use `next/link` directly**, styled with a CSS module class. For a standard inline text link, `@apply link;` (utility in globals.css).
8. **Fonts are CSS variables, not Tailwind classes.** Set them in the CSS module with `font-family: var(--font-name);`. See `src/app/fonts.ts` for the available variables. Code (`pre`, `code`, `kbd`) already uses the mono font via `--font-mono`.
9. **Use theme colors.** Use semantic tokens (`text-foreground`, `bg-background`, `text-muted-foreground`, `bg-muted`, `text-primary`, `bg-primary`, `text-destructive`, etc.). There's only one theme, so never write mode-specific styles (`dark:` variants or light-mode overrides).
10. **Shadcn components use direct imports.** No barrel file — import from the specific path: `import { Button } from "@/components/ui/button"`.
11. **Restyle shadcn components in their own file.** To change how a shadcn component looks site-wide, edit its Tailwind classes directly in `src/components/ui/<name>.tsx`. Don't add global CSS overrides that target `[data-slot=...]`, and don't wrap it just to restyle. (Re-adding a component with `npx shadcn add --overwrite` will discard these edits.) Focusable components use `focus-visible:focus-ring` (utility in `src/styles/focus.css`) instead of shadcn's default halo.
12. **Don't escape apostrophes or quotes in JSX text.** Write `doesn't`, never `doesn&apos;t` (or `&quot;`, `&#39;`). It isn't needed and makes the text harder to read and edit.

## File Structure

```
src/
  app/              # Pages and layouts (App Router)
    fonts.ts        # Font definitions; source of truth for --font-* variables
    globals.css     # Tailwind config, theme variables, base styles
    layout.tsx      # Root layout (TooltipProvider, fonts, site shell)
  components/
    typography.tsx  # All text components (H1–H6, Paragraph, InlineCode, …) in one file
    ui/             # shadcn components (direct imports, no barrel)
  lib/
    utils.ts        # cn() utility
  styles/
    content.css     # The whole type scale, on elements, commented, in one place
```

## Workflow

- Don't run `tsc`, `next build`, or lint after routine edits. The dev server and editor already surface errors, and the user checks UI changes in the browser. Only run them when asked, before a commit or deploy, or after a large multi-file refactor where breakage is likely.

## Content and goatboat

- **This site is read-only.** All content comes from the goatboat API (`../goatboat`) through `@/lib/goatboat`. Never add database access, write calls or admin features here; those belong in goatboat.
- `app/[...path]` renders goatboat pages by path with `MarkdownRenderer`. Drafts render only in local dev.
- **Code pages reach goatboat on their own; never run the stamp or the sync by hand.** The pre-commit hook (`.githooks/pre-commit`, `routes-stamp.mts --stage`) gives each new `page.tsx` its `// goatboat: <id>` first line as it's committed; keep that line when moving or merging a page. On every push to main that touches `src/app/**`, the `routes-sync.yml` action sends goatboat the full list of pages, so added, moved and deleted pages are picked up there. `npm run routes:sync:dry` prints the list without sending it.
- `GOATBOAT_URL` (not a secret) points at production or a local goatboat. `GOATBOAT_READ_TOKEN` is the site's one secret: server-side only, never `NEXT_PUBLIC_`, and read-only on goatboat's side.

## Assets (R2)

- Images live in the separate public R2 bucket `jaygriff`, served from `assets.jaygriff.com`. The `jaygriff-artifacts` bucket is for artifact HTML files, not site images. Upload images with `aws s3 cp … --profile artifacts` and attach them to a goatboat page as an asset (proposed, like any change).
- **New files are named by their content, never by route:** `img/<first 16 hex of sha256>.<ext>`, flat, with `--cache-control "public, max-age=31536000, immutable"`. goatboat's asset rows are the index; never organise the bucket into folders.
- All `next/image` uses share `src/lib/cloudflare-image-loader.ts`. It transforms raster images on `assets.jaygriff.com`; local images, other hosts, and SVGs pass through unchanged. Keep image widths bounded in `next.config.ts`.
- Screenshots of pages (thumbnails for the feed and projects) use `shot-scraper` at a 1280×720 page with `--scale-factor 3`, so the original is 3840×2160, and are kept as lossless PNG originals in R2. Look at the shot before uploading it. Do not JPEG-compress the source; Cloudflare makes optimized delivery variants. Remove the Next.js dev badge (`--javascript "document.querySelectorAll('nextjs-portal').forEach(e => e.remove())"`).

## Scratch

- **Anything for Jay to read (plans, reports, write-ups) goes into goatboat as a page**, proposed through the MCP, complete and published, so he reads it on his site. Not as markdown in `scratch/`.
- `scratch/` (gitignored) is for working files: temp files, scripts, and copies of things to read. Use it instead of `/tmp`.
- Jay edits plans directly; Before implementing a plan, read the file again: his edits are the final say.
- Text search skips gitignored files, so search `scratch/` with ignored files included, or read the file directly.

## Working with Jay

- Build in small slices that work end to end (see `../goatboat/docs/mvp.md`). Prefer simple over clever; don't build infrastructure ahead of need.
- Ask before large changes, schema changes, deletions, commits and pushes. Explain what you're about to do in plain terms.
- Don't merge in ideas that weren't asked for. Propose them separately.
- Don't track or assume the state of goatboat proposals (approved, pending, rejected). Jay manages them; check live only when it matters to the task.

## Git

- Never add a `Co-authored-by` trailer (or any Copilot attribution) to commit messages.
