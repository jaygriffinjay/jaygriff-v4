---
name: ui-reference
description: Map of this site's UI building blocks — page shells, typography, site components by job, which shadcn components are in use, theme tokens, CSS variants and utilities, and UI helpers in lib/ and hooks/. Use before building or changing any page or component, to find what already exists instead of searching src/.
---

# UI reference

What exists and where. The styling rules (CSS modules, `cn()`, responsive, code pages) load on their own from `.github/instructions/`; this is the inventory they assume you know. It's a map, not the source: read a component's file before using props not listed here.

Working order: find the shell and components below → write the TSX and its co-located module → stop. Jay checks UI in his own dev server; don't start one or run builds.

## Page shells

Route groups pick the chrome. All three live in `src/app/`.

| Group | Chrome | Use for |
| --- | --- | --- |
| `(site)` | `SiteChrome`: header, framed page, footer | Ordinary pages: about, contact, projects, resume |
| `(notes)` | none from the layout; `PageLayout` draws `DocsLayout` (sidebar, bar, contents rail) for every path under `/notes/` | Notes and lab pages (the `/notes` index itself is in `(site)`) |
| `(fullscreenpages)` | `FullscreenPagesChrome`: slim bar, no frame, footer | Full-window pages: history |

A standard code page (`(site)` or `(notes)`):

```tsx
// goatboat: <stamped id>
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { Paragraph } from "@/components/typography";
import styles from "./page.module.css";

export default function ThingPage() {
  return (
    <PageLayout>
      <PageHeader />  {/* title + intro (+ byline on notes) from the goatboat row */}
      <Paragraph>…</Paragraph>
    </PageLayout>
  );
}
```

Metadata comes from the row too: the root layout's `generateMetadata` handles it, so a page exports none unless it needs to override.

**`PageLayout`** (`components/site/page-layout.tsx`) runs `requireVisible()`, wraps children in `PageBody`, adds related pages, and an automatic "On this page" when the row has 2+ headings. Props: `aside` (right rail; wrap in `<Aside>` + `<AsideSection title>`), `asideOnMobile` (`"top"` | `"bottom"`), `stickyAside`, `hideNav`, `hideToc`, `hideRelated` (index pages that list their children), `outsideTree` (404s), `tocButton` (button instead of rail), `background` (full-bleed layer behind the panel).

**`PageHeader`** (`components/site/page-header.tsx`): `intro` (fallback when the row has none), `showIntro`, `separator`, `meta` (force the byline on or off), `titleClassName`. On the main sections (`DOT_TITLE_PATHS`) the title is big and in dots (the `dot-title` utility), and the intro is folded away under it (`TitleDisclosure`), opened in place by the title or the chevron beside it (`TitleToggle`); `introBelow` shows it always, with no chevron (About). Any other page's title, notes included, is in dots too, smaller (`dot-heading`), its intro showing in the blue mono font; once its row has `inMyOwnWords`, they always show in a `Speech` bubble under the byline. Over a note's title, wherever the sidebar or contents rail isn't showing (a phone, or hidden from the menu), sit two buttons like a breadcrumb: the project's name (`NotesBar`) at one end, Contents (`TocDisclosure`) at the other. The home page's title folds the same way. The chevron points right, and down while open.

**Layout primitives** (`components/layout/`): `PageBody` owns the vertical rhythm between direct children (`mt-flow`, more above headings), so blocks never set their own outer margins. `FullBleed` lets a block run the full window width out of the frame, at every width. On a phone (under `wide`), a block marked `data-bleed` runs edge to edge when it sits at the top level of page content or in a figure there (`content.css`): `ContentImage`, `CodeBlock` (unless `fit`), `VideoPlayer` and `Table` already mark themselves. `Container` is a centred 640px column for pages outside `PageLayout`.

## Typography (`@/components/typography`)

| Component | What it's for |
| --- | --- |
| `Title` | The page's own h1 (a step under `H1`). `PageHeader` already renders it |
| `H1`–`H6` | Headings in content. `H1` is for markdown h1s; a code page's sections start at `H2` |
| `Paragraph` | Body text |
| `Lead` | Muted, body size: intro under a title, tagline, empty state |
| `Muted` | Small muted paragraph: a one-line summary in a list, side-column copy |
| `CapsLabel` | Small bold all-caps label: side-column headings. Wrap in an `h2` when it heads a section |
| `Small` | Fine print, captions |
| `Text` | Plain span |
| `Blockquote`, `List` (`ordered`), `ListItem` | Block elements |
| `Bold`, `Italic`, `Underline`, `Strikethrough`, `Highlight`, `InlineCode` | Inline |

The scale lives in `src/styles/content.css`, on elements, in `@layer components`, so a class you pass always wins. Each component is its element with `data-prose` (and `data-variant` for `Title`, `Lead`, `Muted`, `CapsLabel`). Inside page content (`PageBody`'s `data-content`), a bare element with no class gets the same look with no component: `<p>` looks like `<Paragraph>`. Code blocks: `CodeBlock` (`components/code-block/CodeBlock.tsx`, async server component), `code` string or `files: CodeFile[]` for a multi-file block; each file (or the single `code`) takes `highlight` ("3-5,8", by the numbers shown), `diff` (lines starting with `+`, `-` or a space; copy copies the new version) and `start` (the first line's number). Markdown: `MarkdownRenderer` with `source`.

## Site components by job (`@/components/site/…`)

**Opening something over the page**
- `Panel`, `PanelTrigger`, `PanelContent` (`bare` for a self-surfaced child), `PanelTitle`, `PanelDescription`, `PanelClose` (`panel.tsx`): drawer on a handheld, modal elsewhere; `<Panel modal>` is a modal on a handheld too. Always use this, not `Dialog`/`Drawer` directly.
- `NavPanel` (`nav-panel.tsx`): a bar that opens a `Panel`, for in-page navigation.

**Lists and cards of pages**
- `NoteCards` (`note-cards.tsx`): grid of page cards. `columns` 3 or 4, `ellipsis="bright"` for a few cards.
- `Feed` (`feed.tsx`): rows of `FeedItem`s with cover, type, date, title, summary.
- `ChildPages`, `PageStream`, `RelatedPages`: the current page's children, children as a dated stream, related cards in a carousel. All async, read the current path themselves.
- `NotesTable`, `NotesFinder`: every note as a sortable/searchable table or list.
- `ProjectEntry`, `ProjectLinks`, `ProjectTree`, `StageDot` / `StageTag` / `StageKey`: project rows, their links, subproject cards, stage indicators.
- `Pagination` + `PageJump` (`pageHref` from `@/lib/page-href`): numbered paging.

**Media in page content** (markdown bodies use the same ones, so a code page looks like a body)
- `ContentImage` (`content-image.tsx`): an image in content. Give `width` and `height` when known (next/image); without them it's resized from a set of widths. Rounded, column-wide at most, edge to edge on a phone when large. One narrower than the column is centred; `align` (`left`, `right`) moves it, as `<img align>` does in a body. `shown` draws it narrower than its own width, its height following and its file sized to match, as `<img width>` does in a body.
- `Figure` (`figure.tsx`): wraps anything with a `title` (caps label above) and/or `caption` (small, centred, below).
- `VideoPlayer` (`video-player.tsx`): `src`, `poster`, `controls`, or `autoPlay loop muted` for a GIF-like loop. Give `width` and `height` when known, so it holds its shape before loading; a body's library videos get theirs, and their poster, from goatboat. Placed like an image: centred when narrower, `align` for left or right.

**On-page structure**
- `PageTabs` (`page-tabs.tsx`): tabs `{ id, label, children }[]`; all panels stay in the HTML, the chosen tab sits in the URL hash. `listClassName`, `tabClassName` for restyling.
- `QuestionList` (`question-list.tsx`): Q&A, a question reveals its answer. `ExpandAllToggle` beside it.
- `StepLinks` + `StepLink`: a previous/next pair with dotted chevrons, whitening on hover, for numbered paging.
- `Carousel` (`carousel.tsx`): `li` cards in a line that scrolls freely, with arrows for a mouse; the caller sizes the cards (the menu's games and gems, related pages).
- `Speech` (`speech.tsx`): Jay's own words in a speech bubble beside his face. Only for words he wrote.
- `Aside` + `AsideSection`: the right rail's wrapper and titled sections.
- `ClampedSummary`, `TrailingEllipsis`: text cut to a few lines with the site's blue ellipsis.
- `BackButton`: back, or home with no history.

**Artifacts**: `Artifact` (`src`, `title`, `description`, `size`, `poster` for a picture that opens it fullscreen, `href`), `ArtifactDock`. Posters inside something that scrolls, clips or moves need a `FullscreenLayer` (`fullscreen.tsx`): an element outside it for what they open.

**Navigation and chrome**, mostly used only by the shells: `SiteHeader`, `SiteNav`, `SiteFooter`, `MobileMenu` (+ `Report*` to feed it), `Breadcrumbs` / `BreadcrumbTrail`, `PageToc` / `TocDisclosure` / `TocList`, `NotesAside` / `NotesBar` / `NotesList` / `ProjectSwitcher`, `SteadyLabel` (nav text that doesn't jump when bolded), `Logo3d` (the logo in the footer), `Logo` (the flat one, as an SVG).

**The menu**, behind the chevron at the navbar's end at every width: `mobile-menu.tsx` is the overlay and where you are; `menu-sections.tsx` the sections, in order, and how they open; `menu-contents.tsx` what's in each. Its data comes from `/api/menu` (`src/lib/menu.ts`) the first time it opens, so pages don't carry it. Pages tell it where you are with `ReportTitle`, `ReportToc`, `ReportNotes`, `ReportProject` and `ReportArtifact`; the one you're on comes first, outlined in dots. With a mouse the same contents are dropdowns under the navbar's links too (`nav-dropdowns.tsx`). A layout's own switches (`Navbar`'s `layout`, the notes') get a button beside the chevron.

**Homepage**: `HomeFeed`, `HomeFeedMore`, `HomeHeader` (my name in dots, a line about the site folded under it), `NowAside`, `GamesAside`, `FeedBars`, `BylineChips` / `PageByline`.

## shadcn (`@/components/ui/<name>`)

In use in the site (already restyled to match): `badge`, `table`, `popover`, `dropdown-menu`, `tooltip` (provider in the root layout), `button`, `tabs`, `separator`, `spinner`, `card`, `breadcrumb`. `dialog` and `drawer` are used inside `Panel`, don't reach for them directly. `Table` takes `columns` (its column count) to size on a curve, at least 10rem a column, instead of spanning the column; `TableHead` and `TableCell` take `align` (`left`, `center`, `right`; right lines up digits), as markdown's colons do.

Everything else in `src/components/ui/` is installed but not used in the site yet (most appear only on the `/notes/components` demo pages), so it still has shadcn's default look and may need restyling in its own file the first time.

Icons: `lucide-react`.

## Theme (`src/app/globals.css`)

**Colours** (as `text-*`, `bg-*`, `border-*`): `background`, `foreground` (body gray), `heading` (a step brighter; never blue), `primary` (link blue `#58a6ff`), `primary-foreground`, `violet` (second accent, for accent headings that mustn't read as links), `code`, `muted`, `muted-foreground`, `card`, `popover`, `secondary`, `accent` (hover surface for rows and menu items), `destructive`, `border`, `input`, `separator` (faded blue rule between regions), `hover` (border of a hovered card or pill), `ring`.

**Type sizes** (fluid, 375→1024px): `text-title`, `text-h1`–`text-h4`, `text-base`, `text-codeblock`.

**Spacing**: `flow` (between blocks: `gap-flow`, `mt-flow`), `heading-above`, `heading-below`.

**Widths**: `max-w-content` / `page` (60rem), `aside` (16rem), `var(--container-notes)` (14rem, CSS only). **Radius**: `rounded-sm`…`rounded-4xl` from `--radius`, `var(--radius-artifact)`.

**Fonts** (CSS only, `font-family: var(…)`): `--font-geist-sans` (body, headings), `--font-structural` (Inter: nav, footer, labels, sidebars, contents), `--font-mono` (JetBrains Mono; code already uses it), `--font-sekuya` (my name on the resume only; the site name is in `dot-heading`).

**Variants**: `wide:` (56rem, the one layout breakpoint), `navlinks:` (45rem, only for whether the site's links are in the navbar or the row under it), `touch:`, `handheld:`. Rules for choosing them are in the responsive instructions.

**Utilities** (`src/styles/`): `link` (standard text link; set `--link-color` to change its colour), `focus-ring` (as `focus-visible:focus-ring`), `scrollbar-blue`, `dot-heading` (a section heading in blue dots, as real text in the `--font-jersey-10-dots` font; sizes in whole rems only, as on My stack and About), `dot-label` (a small label in the same dots, as in the footer and `StepLinks`), `dot-title` (a big page title in finer dots, also real text; sizes in steps of 2rem), `dot-button` (a button at the top of a page: a `DotIcon` and gray mono text, a dotted box round it on hover; the byline's parts and the two buttons over a note's title).

## Helpers

- `@/lib/page-meta`: `currentPath()`, `getCurrentPage()`, `requireVisible()`, `currentPageMetadata()`, `isVisible`, `siteUrl`.
- `@/lib/goatboat`: the read API (`listContent`, `listFeed`, `getContentByPath`, `listNotes`, `listProjects`, `listTags`, `listTree`, `getNotesNav`) and its types (`ContentItem`, `FeedItem`, `Project`, `TocEntry`, …).
- `@/lib/notes`: cached notes navs for the current page or a project.
- `@/lib/dates`: `formatDate` ("Nov 4, 2026", Central), `sameDay`.
- `@/lib/excerpt`: `excerpt` (opening markdown blocks), `plainExcerpt`.
- `@/lib/device`: `matches(query)`, `useMedia(query)` for `touch` / `handheld`.
- `@/lib/scroll-box`: `scrollBox`, `revealIn` (scroll a box, not the page).
- `@/lib/slugify-heading`: heading ids matching goatboat's.
- Hooks: `useActiveHeading` / `pinHeading`, `useJumpAfterClose` (jump to a heading after a modal closes), `useShownPart`.
- Images: `next/image` with R2 URLs on `assets.jaygriff.com`; the loader is already configured. In page content, use `ContentImage`; elsewhere, `CONTENT_IMAGE_SIZES` (`@/lib/content-image-sizes`) is `sizes` for an image as wide as the content column.
- A test page can show the code that renders it: `import source from "./file.tsx?raw"` gives a `.tsx` file's text (a turbopack rule in `next.config.ts`), as `/notes/md-html-tsx` does.

## Past design decisions

Many looks were chosen on lab pages under `/notes/` that keep the alternatives and the reasoning. Read the page before redesigning the same thing: `truncation-cues` (ellipsis), `hover-highlights`, `hover-borders`, `hover-speed`, `link-hovers`, `text-colors`, `muted-text`, `blues`, `accent-colors`, `heading-fonts`, `body-text`, `spacing`, `feed-entry-styles`, `feed-meta-bars`, `byline-designs`, `page-tabs`, `breadcrumb-trail`, `code-blocks`, `components`.
