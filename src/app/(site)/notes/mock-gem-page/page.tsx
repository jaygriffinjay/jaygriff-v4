// goatboat: b680707e-6a1c-478f-903f-300b897bc67f
import { notFound } from "next/navigation";
import { Artifact } from "@/components/site/artifact";
import { NoteCards } from "@/components/site/note-cards";
import { ArticleHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { PageTabs, type PageTab } from "@/components/site/page-tabs";
import { PostFeed } from "@/components/site/post-feed";
import { H3 } from "@/components/typography";
import { NoteRows, PartOf, Releases } from "@/components/site/work-parts";
import { getContentByPath, getHomeFeed, htmlFile, type ContentItem } from "@/lib/goatboat";
import { cardOf } from "@/lib/mock-content";
import {
  commentsFor,
  GEM_PROJECTS,
  GEMS_NOTES,
  HOSTING_NOTE,
  OTHER_GEMS,
  PHOSPHENE_NOTES,
  phosphenePosts,
  RELEASES,
} from "@/lib/mock-phosphene";
import { slugifyHeading } from "@/lib/slugify-heading";
import styles from "./page.module.css";

// A mock: the Phosphene gem's page as it is (/gems/phosphene, from ContentPage), with the projects it's part of under
// its header, and everything under the gem as tabs, as on the project mock: the discussion (its posts, each with its
// comments), its releases, its issues, its other notes, and what's related. The real parts are the real page's, so
// the two compare one to one; the new parts are marked below. Posts, comments, the second release and its second
// project are made up (src/lib/mock-phosphene.ts).

const PATH = "/gems/phosphene";

export default async function MockGemPage() {
  const result = await getContentByPath(PATH);
  if (!result || "redirectTo" in result) notFound();
  const { item } = result;
  const file = htmlFile(item.assets);

  // new: its posts, its notes, and what's reached through its projects
  const { items } = await getHomeFeed(400, "latest", "all").catch(() => ({ items: [] as ContentItem[] }));
  const byPath = new Map(items.map((one) => [one.path, one]));
  const pages = (paths: string[]) => paths.map((path) => byPath.get(path)).filter((i): i is ContentItem => !!i);
  const { gemPosts, prints, started } = phosphenePosts(items);
  const fromPhosphene = [prints, started].filter((i): i is ContentItem => !!i);
  // the issues without their section's chip, as the tab already says they're issues
  const issues = pages(PHOSPHENE_NOTES).map((note) => ({ ...note, section: null }));
  const notes = pages([HOSTING_NOTE]);

  // new: the tabs, the discussion first; a tab with nothing in it isn't shown
  const shown: (PageTab | false)[] = [
    {
      id: "discussion",
      label: "Discussion",
      children: <PostFeed items={gemPosts} commentsFor={commentsFor} compact threaded />,
    },
    {
      id: "releases",
      label: "Releases",
      children: <Releases name={item.title} releases={RELEASES} />,
    },
    issues.length > 0 && {
      id: "issues",
      label: `Issues ${issues.length}`,
      children: <NoteRows notes={issues} />,
    },
    notes.length > 0 && {
      id: "notes",
      label: `Notes ${notes.length}`,
      children: <NoteRows notes={notes} />,
    },
    {
      id: "related",
      label: "Related",
      children: (
        <>
          <H3>From Phosphene</H3>
          <PostFeed items={fromPhosphene} commentsFor={commentsFor} compact />
          <H3>From Gems</H3>
          <NoteCards pages={pages(OTHER_GEMS).map(cardOf)} columns={4} />
          <NoteRows notes={pages(GEMS_NOTES)} className={styles.moreNotes} />
        </>
      ),
    },
  ];
  const tabs = shown.filter((tab): tab is PageTab => !!tab);

  return (
    // no contents: the real gem page has none, as it has no body (its tabs' headings would make one here)
    <PageLayout siteFrame hideToc>
      <ArticleHeader title={item.title} titleId={slugifyHeading(item.title)} intro={item.description} byline={item} />
      {/* new: the projects it's part of */}
      <PartOf projects={GEM_PROJECTS} />
      {file && <Artifact src={file.url} title={item.title} description={item.description} size="lg" />}

      {/* new: everything under the gem, as tabs, each the whole of the page below it */}
      <PageTabs tabs={tabs} className={styles.tabs} />
    </PageLayout>
  );
}
