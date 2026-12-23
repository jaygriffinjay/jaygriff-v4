import { Lead, Title } from "@/components/typography";
import { currentPath, getCurrentPage, isDocsPath, titleFromPath } from "@/lib/page-meta";
import { cn } from "@/lib/utils";
import type { BylineItem } from "./byline-chips";
import { ReportHeader } from "./mobile-menu";
import { NoteDisclosure } from "./note-disclosure";
import { PageByline } from "./page-byline";
import { Speech } from "./speech";
import { TitleDisclosure } from "./title-disclosure";
import styles from "./page-header.module.css";

/** The site's main sections, whose titles are big and in dots (styles/dot-title.css). My stack is one too, though it's
 * only linked from the footer */
const DOT_TITLE_PATHS = new Set([
  "/posts",
  "/projects",
  "/notes",
  "/gems",
  "/games",
  "/about",
  "/my-stack",
]);

type TitleDots = "section" | "note";

/** Which titles are in dots: a main section's, and a note's. Any other page's is ordinary text */
export const titleDots = (path: string): TitleDots | undefined =>
  DOT_TITLE_PATHS.has(path) ? "section" : isDocsPath(path) ? "note" : undefined;

type ArticleHeaderProps = {
  title: string;
  /** The title's anchor, for the contents' link back to the top. */
  titleId?: string;
  intro?: string | null;
  /** The page's row, for the byline; without it there's no byline. */
  byline?: BylineItem | null;
  separator?: boolean;
  /** The title in dots, and the intro in the same blue and the mono font (titleDots). `section`: a main section's, very big, with its intro folded away under it, opened by the title or the chevron beside it (TitleDisclosure). `note`: a note's, smaller, as it can be a whole sentence, with its intro showing */
  dots?: TitleDots;
  /** On a main section, the intro under the title as on any other page, and no chevron (the About page) */
  introBelow?: boolean;
  /** On a note, my own words on it, the short of it for someone deciding whether to read on: in a speech bubble folded away under the header, opened by the title or the chevron it then has. A note without them has no chevron */
  ownWords?: string | null;
  className?: string;
  titleClassName?: string;
};

/** The header itself; ArticleHeader is the one for a page. Used alone where it's only shown (/notes/summary-fields) */
export function HeaderBody({
  title,
  titleId,
  intro,
  byline,
  separator = true,
  dots,
  introBelow,
  ownWords,
  className,
  titleClassName,
}: ArticleHeaderProps) {
  // A main section's intro is folded away under its title
  const folded = Boolean(dots === "section" && intro && !introBelow);
  // A note's title opens my words on it, once I've written them
  const words = (dots === "note" && ownWords?.trim()) || null;
  const heading = (
    <Title
      id={titleId}
      className={cn(
        dots === "section" && styles.dotTitle,
        dots === "note" && styles.noteTitle,
        (folded || words) && styles.titleBesideChevron,
        titleClassName,
      )}
    >
      {title}
    </Title>
  );
  const introLine = intro && !folded && (
    <Lead className={cn(styles.intro, dots && styles.introDisplay)}>{intro}</Lead>
  );
  const bylineRow = byline && <PageByline item={byline} />;

  if (words) {
    return (
      <header className={cn(styles.header, className)}>
        <NoteDisclosure
          label={`Jay on this note: ${title}`}
          heading={heading}
          className={styles.titleRow}
          below={
            <>
              {introLine}
              {bylineRow}
            </>
          }
        >
          <Speech>{words}</Speech>
        </NoteDisclosure>
      </header>
    );
  }

  return (
    <header className={cn(styles.header, className)}>
      {folded ? (
        <TitleDisclosure title={title} heading={heading} className={styles.titleRow}>
          {intro}
        </TitleDisclosure>
      ) : (
        heading
      )}
      {introLine}
      {bylineRow}
      {separator && <div className={cn(styles.separator, byline && styles.separatorAfterByline)} />}
    </header>
  );
}

/**
 * A page's header: its title, intro and, on an article, its byline (author, date, related notes), closed off with a
 * rule. The one header for code pages (PageHeader) and markdown pages (ContentPage). An article also hands the phone
 * menu the same header, so it's in reach however far down you are; that copy leaves out the title's id, so it's unique.
 */
export function ArticleHeader(props: ArticleHeaderProps) {
  return (
    <>
      {props.byline && <ReportHeader header={<HeaderBody {...props} titleId={undefined} />} />}
      <HeaderBody {...props} />
    </>
  );
}

/**
 * The current page's header, from its goatboat row. A page can pass `title` for a heading other than its name (the
 * row's title stays the name in the tab, links and lists), `intro` for when the row has none, turn the
 * separator off, or style its title with `titleClassName`. A page with an intro of its own elsewhere turns this one's
 * off with `showIntro={false}`, so the row's description only feeds the page's metadata. The byline shows on notes,
 * which are articles, and not on site pages like /about; `meta` overrides that either way.
 */
export async function PageHeader({
  title,
  className,
  titleClassName,
  intro: fallbackIntro,
  showIntro = true,
  introBelow,
  separator = true,
  meta,
}: {
  /** The heading, when it isn't the page's name; the row's title still names the page everywhere else. */
  title?: string;
  className?: string;
  titleClassName?: string;
  intro?: string;
  showIntro?: boolean;
  /** On a main section, the intro under the title instead of behind the chevron */
  introBelow?: boolean;
  separator?: boolean;
  meta?: boolean;
}) {
  const page = await getCurrentPage();
  const path = await currentPath();
  const showMeta = page && (meta ?? path.startsWith("/notes/"));

  return (
    <ArticleHeader
      title={title ?? page?.item.title ?? titleFromPath(path)}
      intro={showIntro ? (page?.item.intro ?? page?.item.description ?? fallbackIntro) : null}
      byline={showMeta ? page.item : null}
      separator={separator}
      dots={titleDots(path)}
      introBelow={introBelow}
      ownWords={page?.item.inMyOwnWords}
      className={className}
      titleClassName={titleClassName}
    />
  );
}
