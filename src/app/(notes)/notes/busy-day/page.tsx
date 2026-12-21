// goatboat: e45ee3f3-74ed-4771-9ea0-63423b9d1342
import { CardPile, type PileCard } from "@/components/site/card-pile";
import { HomeFeed, type Bars } from "@/components/site/home-feed";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { H2, Paragraph } from "@/components/typography";
import { getHomeFeed, listNotes, type ContentItem } from "@/lib/goatboat";
import { getProjectNotesNav } from "@/lib/notes";
import { relatedNotes } from "@/lib/related";
import styles from "./page.module.css";

/** What an entry is, by what it's for: the ladder from loudest to quietest on the feed. */
type Kind = "writing" | "project" | "gem" | "record" | "lab" | "sample" | "issue";

// Sections that hold design tests, in any project; and those that hold Jay's own writing (there's no post type in use)
const LAB_SECTIONS = new Set(["ui-testing", "tests", "components"]);
const WRITING_SECTIONS = new Set(["thoughts-on-ai", "personal"]);

const kindOf = (item: ContentItem): Kind => {
  if (item.projectCard) return "project";
  if (item.type === "artifact") return "gem";
  const section = item.section?.slug;
  if (item.type === "post" || item.authorship === "human" || (section && WRITING_SECTIONS.has(section)))
    return "writing";
  if (section === "samples") return "sample";
  if (section === "issues") return "issue";
  if (section && LAB_SECTIONS.has(section)) return "lab";
  return "record";
};

// How many of each kind make the day: busy, as a day of work on the site is
const WANT: Record<Kind, number> = { writing: 1, project: 1, gem: 4, record: 3, lab: 5, sample: 1, issue: 1 };

// The kinds in the day's order, loudest first: each gets an hour of the day, so the feed lists them in this order
const ORDER: Kind[] = ["writing", "project", "gem", "record", "lab", "sample", "issue"];

// Two made-up samples, so the day's sample pile is a pile; there's only one published sample so far
const STAND_IN_SAMPLES: PileCard[] = [
  {
    path: "#rust-lifetimes",
    title: "Rust lifetimes for people who'd rather not",
    description: "A gentle walk through borrowing, with one diagram per idea.",
    standIn: true,
  },
  {
    path: "#css-grid-week",
    title: "A week of CSS grid, one layout a day",
    description: "Seven small layouts, each with the grid lines drawn in.",
    standIn: true,
  },
];

/** Real entries from the feed, the newest of each kind, moved onto one day: each kind its own hour, in the ladder's
 * order, a minute apart within it. */
async function busyDay() {
  const { items } = await getHomeFeed(400, "latest", "all").catch(() => ({ items: [] as ContentItem[] }));
  const picked = new Map<Kind, ContentItem[]>(ORDER.map((kind) => [kind, []]));
  for (const item of items) {
    const list = picked.get(kindOf(item))!;
    if (list.length < WANT[kindOf(item)]) list.push(item);
  }
  return new Map(
    ORDER.map((kind, hour) => [
      kind,
      picked.get(kind)!.map((item, minute) => ({
        ...item,
        // 6pm Central for the first kind, an hour earlier for each after, so the newest-first feed keeps this order
        publishedAt: new Date(Date.UTC(2026, 11, 21, 0 - hour, 59 - minute)).toISOString(),
      })),
    ]),
  );
}

/** What the bars under each entry need, as the home page loads them (home-feed-batch.ts). */
async function barsFor(items: ContentItem[]): Promise<Bars> {
  const notes = items.length ? await listNotes().catch(() => []) : [];
  const slugs = [...new Set(items.flatMap((item) => (item.project ? [item.project.slug] : [])))];
  return {
    navs: Object.fromEntries(await Promise.all(slugs.map(async (slug) => [slug, await getProjectNotesNav(slug)]))),
    related: Object.fromEntries(items.map((item) => [item.path, relatedNotes(item, notes)])),
  };
}

const toCard = (item: ContentItem): PileCard => ({ path: item.path, title: item.title, description: item.description });

export default async function BusyDayPage() {
  const day = await busyDay();
  const all = ORDER.flatMap((kind) => day.get(kind)!);
  const bars = await barsFor(all);
  // the proposed day: writing read in the feed, as a post is (marked a post here, so the feed shows its words), the
  // project, gems and records as now; issues gone; lab pages and samples piled
  const inFeed = [
    ...day.get("writing")!.map((item) => ({ ...item, type: "post" as const })),
    ...(["project", "gem", "record"] as Kind[]).flatMap((kind) => day.get(kind)!),
  ];

  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        One busy day of work, mocked up from real entries: the newest post, project, gems, notes, design tests and
        sample from the feed, all moved onto Sunday, December 20. First the day as the feed shows it now, then as it
        would with each kind in its place on the ladder, loudest first.
      </Paragraph>

      <H2>Today</H2>
      <Paragraph>
        Every page that isn't a project is a card, your own writing included, so it, notes, design tests, the sample
        and an issue all line up in one grid, each as loud as the others.
      </Paragraph>
      <div className={styles.frame}>
        <HomeFeed items={all} bars={bars} />
      </div>

      <H2>Proposed</H2>
      <Paragraph>
        Writing is read in the feed, its opening words showing, as a post's are. The project and the gems as now.
        Notes stay cards: they're real reading. Design tests and samples each go in a pile with a line saying what
        they are, and the issue is off the feed.
      </Paragraph>
      <div className={styles.frame}>
        <HomeFeed items={inFeed} bars={bars} />
        <div className={styles.piles}>
          <CardPile
            cards={day.get("lab")!.map(toCard)}
            label="Design tests"
            explainer="options I compared before choosing"
          />
          <CardPile
            cards={[...day.get("sample")!.map(toCard), ...STAND_IN_SAMPLES]}
            label="Samples"
            explainer="stand-in posts I generated while building the site"
          />
        </div>
      </div>
    </PageLayout>
  );
}
