import { Lead, Title } from "@/components/typography";
import { Separator } from "@/components/ui/separator";
import { currentPath, getCurrentPage, titleFromPath } from "@/lib/page-meta";
import { cn } from "@/lib/utils";
import type { BylineItem } from "./byline-chips";
import { ReportHeader } from "./mobile-menu";
import { PageByline } from "./page-byline";
import styles from "./page-header.module.css";

type ArticleHeaderProps = {
  title: string;
  /** The title's anchor, for the contents' link back to the top. */
  titleId?: string;
  intro?: string | null;
  /** The page's row, for the byline; without it there's no byline. */
  byline?: BylineItem | null;
  separator?: boolean;
  className?: string;
  titleClassName?: string;
};

function HeaderBody({ title, titleId, intro, byline, separator = true, className, titleClassName }: ArticleHeaderProps) {
  return (
    <header className={cn(styles.header, className)}>
      <Title id={titleId} className={titleClassName}>
        {title}
      </Title>
      {intro && <Lead className={styles.intro}>{intro}</Lead>}
      {byline && <PageByline item={byline} />}
      {separator && <Separator className={cn(styles.separator, byline && styles.separatorAfterByline)} />}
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
  separator = true,
  meta,
}: {
  /** The heading, when it isn't the page's name; the row's title still names the page everywhere else. */
  title?: string;
  className?: string;
  titleClassName?: string;
  intro?: string;
  showIntro?: boolean;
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
      className={className}
      titleClassName={titleClassName}
    />
  );
}
