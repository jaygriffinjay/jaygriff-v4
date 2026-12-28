import { Lead, Title } from "@/components/typography";
import { currentPath, getCurrentPage, titleFromPath } from "@/lib/page-meta";
import { cn } from "@/lib/utils";
import type { BylineItem } from "./byline-chips";
import { ReportTitle } from "./mobile-menu";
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

type TitleDots = "section" | "page";

/** How big a page's title in dots is: a main section's, or any other page's */
export const titleDots = (path: string): TitleDots => (DOT_TITLE_PATHS.has(path) ? "section" : "page");

type ArticleHeaderProps = {
  title: string;
  /** The title's anchor, for the contents' link back to the top. */
  titleId?: string;
  intro?: string | null;
  /** The page's row, for the byline; without it there's no byline. */
  byline?: BylineItem | null;
  separator?: boolean;
  /** The title is in dots, and the intro in the same blue and the mono font. `section`: a main section's, very big, with its intro folded away under it, opened by the title or the chevron beside it (TitleDisclosure). `page`, unless told otherwise: any other page's, notes included, smaller, as it can be a whole sentence, with its intro showing (titleDots) */
  dots?: TitleDots;
  /** On a main section, the intro under the title as on any other page, and no chevron (the About page) */
  introBelow?: boolean;
  /** On a note, my own words on it, the short of it for someone deciding whether to read on: always showing, in a speech bubble under the byline (/notes/own-words-designs compares the options) */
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
  dots = "page",
  introBelow,
  ownWords,
  className,
  titleClassName,
}: ArticleHeaderProps) {
  // A main section's intro is folded away under its title
  const folded = Boolean(dots === "section" && intro && !introBelow);
  // My words on a note, once I've written them
  const words = (dots === "page" && ownWords?.trim()) || null;
  const heading = (
    <Title
      id={titleId}
      className={cn(
        dots === "section" && styles.dotTitle,
        dots === "page" && styles.pageTitle,
        folded && styles.titleBesideChevron,
        titleClassName,
      )}
    >
      {title}
    </Title>
  );
  const introLine = intro && !folded && (
    <Lead className={styles.intro}>{intro}</Lead>
  );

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
      {byline && <PageByline item={byline} />}
      {words && (
        <div className={styles.ownWords}>
          <Speech>{words}</Speech>
        </div>
      )}
      {separator && <div className={cn(styles.separator, (byline || words) && styles.separatorAfterByline)} />}
    </header>
  );
}

/**
 * A page's header: its title, intro and, on an article, its byline (author, date, related notes), closed off with a
 * rule. The one header for code pages (PageHeader) and markdown pages (ContentPage). It also gives the phone
 * menu the page's title, for the menu's "you're here".
 */
export function ArticleHeader(props: ArticleHeaderProps) {
  return (
    <>
      <ReportTitle title={props.title} />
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
