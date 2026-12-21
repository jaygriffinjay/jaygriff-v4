// goatboat: 3d488a08-09a0-48fe-b674-0d2000bf5fd7
import { notFound } from "next/navigation";
import { MarkdownRenderer } from "@/components/markdown/MarkdownRenderer";
import { NoteCards } from "@/components/site/note-cards";
import { ArticleHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { PageToc } from "@/components/site/page-toc";
import { PageTabs, type PageTab } from "@/components/site/page-tabs";
import { PostFeed } from "@/components/site/post-feed";
import { H3, Muted } from "@/components/typography";
import { NoteRows, PartOf } from "@/components/site/work-parts";
import { getContentByPath, getHomeFeed, type ContentItem } from "@/lib/goatboat";
import { asPosted, cardOf } from "@/lib/mock-content";
import { commentsFor, GEM_PROJECTS, GEMS_NOTES, HOSTING_NOTE } from "@/lib/mock-phosphene";
import { slugifyHeading } from "@/lib/slugify-heading";
import styles from "./page.module.css";

// A mock: a note's page as it is (/notes/gems-multi-file-apps, from ContentPage), with the projects it's part of
// under its header, and under its body tabs, as on the project mock: the discussion (the post it was shared in, a
// "notable note", with its comments) and what's related. The real parts are the real page's, so the two compare one to one; the new parts
// are marked below. The post, its comments and the note being part of Phosphene are made up
// (src/lib/mock-phosphene.ts).

// The page shows the row's title, so a leading "# Title" in the body would repeat it (as ContentPage does)
const withoutLeadingTitle = (body: string) => body.replace(/^\s*#\s+[^\n]*\n?/, "");

// Gems first, as the note is filed there; Phosphene, as it's about hosting Phosphene's library
const PROJECTS = [...GEM_PROJECTS].reverse();

export default async function MockNotePage() {
  const result = await getContentByPath(HOSTING_NOTE);
  if (!result || "redirectTo" in result) notFound();
  const { item } = result;
  const body = item.body;
  const toc = body ? item.toc : null;

  // new: the post it was shared in, and what's reached through its projects
  const { items } = await getHomeFeed(400, "latest", "all").catch(() => ({ items: [] as ContentItem[] }));
  const byPath = new Map(items.map((one) => [one.path, one]));
  const pages = (paths: string[]) => paths.map((path) => byPath.get(path)).filter((i): i is ContentItem => !!i);
  const posted = asPosted(
    byPath.get(HOSTING_NOTE) ?? item,
    7,
    "Why gems can be more than one file now, and what it fixed for Phosphene.",
  );
  const gem = byPath.get("/gems/phosphene");

  // new: the tabs: the post it was shared in (a notable note) with its comments, and what's reached through its
  // projects
  const tabs: PageTab[] = [
    {
      id: "discussion",
      label: "Discussion",
      children: (
        <>
          <Muted>Shared on the wall as a notable note.</Muted>
          {posted && <PostFeed items={[posted]} commentsFor={commentsFor} compact threaded />}
        </>
      ),
    },
    {
      id: "related",
      label: "Related",
      children: (
        <>
          <H3>From Gems</H3>
          <NoteRows notes={pages(GEMS_NOTES)} />
          <H3>From Phosphene</H3>
          {gem && <NoteCards pages={[cardOf(gem)]} columns={3} className={styles.cards} />}
        </>
      ),
    },
  ];

  return (
    <PageLayout
      aside={toc?.length ? <PageToc title={item.title} entries={toc} collapseBelow="rail" /> : undefined}
      asideOnMobile="top"
    >
      <ArticleHeader title={item.title} titleId={slugifyHeading(item.title)} intro={item.description} byline={item} />
      {/* new: the projects it's part of */}
      <PartOf projects={PROJECTS} />
      {body && <MarkdownRenderer source={withoutLeadingTitle(body)} images={item.images} />}

      {/* new: everything under the note, as tabs, each the whole of the page below it */}
      <PageTabs tabs={tabs} className={styles.tabs} />
    </PageLayout>
  );
}
