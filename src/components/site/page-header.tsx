import { Lead, Title } from "@/components/typography";
import { TITLE_DOTS } from "@/lib/name-dots";
import { currentPath, getCurrentPage, titleFromPath } from "@/lib/page-meta";
import { cn } from "@/lib/utils";
import type { BylineItem } from "./byline-chips";
import { ReportHeader } from "./mobile-menu";
import { PageByline } from "./page-byline";
import { ParticleTitle } from "./particle-title";
import { TitleDisclosure } from "./title-disclosure";
import styles from "./page-header.module.css";

/** The site's main sections, whose titles are drawn big in dots (ParticleTitle) rather than as plain text */
export const PARTICLE_TITLE_PATHS = new Set(["/posts", "/projects", "/notes", "/gems", "/games", "/about"]);

type ArticleHeaderProps = {
  title: string;
  /** The title's anchor, for the contents' link back to the top. */
  titleId?: string;
  intro?: string | null;
  /** The page's row, for the byline; without it there's no byline. */
  byline?: BylineItem | null;
  separator?: boolean;
  /** Draw the title big in dots, for a main section's page, with its intro folded away under it, opened by the title or the chevron beside it (TitleDisclosure) */
  particles?: boolean;
  /** With `particles`, the intro under the title as on any other page, and no chevron (the About page) */
  introBelow?: boolean;
  /** Something right after the title, level with it: the home page's chevron that opens my bio */
  action?: React.ReactNode;
  className?: string;
  titleClassName?: string;
};

function HeaderBody({
  title,
  titleId,
  intro,
  byline,
  separator = true,
  particles,
  introBelow,
  action,
  className,
  titleClassName,
}: ArticleHeaderProps) {
  // A main section's intro is folded away under its title
  const folded = Boolean(particles && intro && !introBelow && !action);
  const heading = particles ? (
    // The heading keeps the title as text for screen readers; the dots are only its picture
    <Title
      id={titleId}
      className={cn(styles.particleTitle, (action || folded) && styles.titleBesideAction, titleClassName)}
    >
      <span className={styles.srOnly}>{title}</span>
      <ParticleTitle text={title} grid={TITLE_DOTS} />
    </Title>
  ) : (
    <Title id={titleId} className={cn(action && styles.titleBesideAction, titleClassName)}>
      {title}
    </Title>
  );
  return (
    <header className={cn(styles.header, className)}>
      {folded ? (
        <TitleDisclosure title={title} heading={heading} className={styles.titleRow}>
          {intro}
        </TitleDisclosure>
      ) : action ? (
        <div className={styles.titleRow} data-title-row>
          {heading}
          {action}
        </div>
      ) : (
        heading
      )}
      {intro && (!particles || introBelow) && (
        <Lead className={cn(styles.intro, particles && styles.introDisplay)}>{intro}</Lead>
      )}
      {byline && <PageByline item={byline} />}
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
      particles={PARTICLE_TITLE_PATHS.has(path)}
      introBelow={introBelow}
      className={className}
      titleClassName={titleClassName}
    />
  );
}
