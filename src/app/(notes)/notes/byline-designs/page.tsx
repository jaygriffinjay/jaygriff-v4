// goatboat: 37861be8-7c45-42b7-9959-1997b01a8aa6
import { H2, InlineCode, Muted, Paragraph } from "@/components/typography";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { BylineChips } from "@/components/site/byline-chips";
import { relatedNotes } from "@/lib/related";
import { getContentByPath, listNotes, type ContentItem, type NoteListItem } from "@/lib/goatboat";
import { Designs, type Sample, type SampleTag } from "./designs";
import styles from "./page.module.css";

// Real pages to show each design with: a code note and a markdown note
const SAMPLE_PATHS = ["/notes/route-groups", "/notes/mvp"];

// Made up, to show what a handwritten post would say; posts aren't in the notes
const SAMPLE_POST: ContentItem = {
  id: "sample-post",
  parentId: null,
  slug: "a-handwritten-post",
  path: "/posts/a-handwritten-post",
  type: "post",
  status: "published",
  title: "A handwritten post",
  description: "A made-up post, to see the byline for something I wrote myself.",
  intro: null,
  body: null,
  toc: null,
  format: "md",
  componentKey: null,
  contentHash: null,
  authors: ["Jay Griffin"],
  authorship: "human",
  authorshipNote: null,
  tags: ["writing", "meta"],
  projectId: null,
  publishedAt: "2026-10-12T16:00:00.000Z",
  revisedAt: "2026-11-20T16:00:00.000Z",
  sortOrder: 0,
  source: "db",
  file: null,
  missingSince: null,
  createdAt: "2026-10-12T16:00:00.000Z",
  updatedAt: "2026-11-20T16:00:00.000Z",
  link: null,
  project: null,
  section: null,
  assets: [],
};

// Each of the page's tags, with how many notes carry it and the latest few others, for the tags panel
function tagsFor(item: ContentItem, notes: NoteListItem[]): SampleTag[] {
  return (item.tags ?? []).map((tag) => {
    const tagged = notes.filter((n) => n.tags?.includes(tag));
    return {
      tag,
      count: tagged.length,
      others: tagged
        .filter((n) => n.path !== item.path)
        .slice(0, 3)
        .map((n) => ({ title: n.title, path: n.path })),
    };
  });
}

/** Ways to show a page's author, dates, AI authorship and tags without crowding its header: a test page. */
export default async function BylineDesignsPage() {
  const [pages, notes] = await Promise.all([
    Promise.all(SAMPLE_PATHS.map((path) => getContentByPath(path).catch(() => null))),
    listNotes().catch(() => [] as NoteListItem[]),
  ]);
  const items = pages.flatMap((page) => (page && !("redirectTo" in page) ? [page.item] : []));

  const samples: Sample[] = [...items, SAMPLE_POST].map((item) => ({
    item,
    kind: item.type === "post" ? "post" : "note",
    madeUp: item.id === SAMPLE_POST.id,
    tags: tagsFor(item, notes),
    related: relatedNotes(item, notes),
  }));

  return (
    <PageLayout hideRelated hideToc>
      <PageHeader
        meta={false}
        intro="Ways to show who wrote a page, when, how much AI was involved and its tags, without a cluttered header: the short version in the byline, the rest in panels you open."
      />

      <Paragraph>
        Each design is shown for a code note, a markdown note and a made-up handwritten post. Hover a part of the byline,
        or click it on a phone, to open its panel. The explanations in the author panel are draft copy in{" "}
        <InlineCode>designs.tsx</InlineCode>, to rewrite in your own words.
      </Paragraph>

      <Designs samples={samples} />

      <section className={styles.current}>
        <H2>Current: the real byline</H2>
        <Muted>Design F as it ships in page headers, from the shared component.</Muted>
        {samples.map(({ item, related }) => (
          <div key={item.id} className={styles.frame}>
            <BylineChips item={item} related={related} />
          </div>
        ))}
      </section>
    </PageLayout>
  );
}
