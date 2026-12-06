// goatboat: 146627cf-9277-4df9-9cec-7da658b9754f
import NextLink from "next/link";
import { Box, Clock3, FileText, Hash } from "lucide-react";
import { H2, H4, Muted, Paragraph } from "@/components/typography";
import { RelatedPanel } from "@/components/site/byline-chips";
import { HomeFeed } from "@/components/site/home-feed";
import { NotesBar } from "@/components/site/notes-bar";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { getHomeFeed, listNotes, type ContentItem, type NotesNav } from "@/lib/goatboat";
import { getProjectNotesNav } from "@/lib/notes";
import { noteTagHref } from "@/lib/page-href";
import { relatedNotes, type RelatedNote } from "@/lib/related";
import styles from "./page.module.css";

// Jay is in Central time, as in the feed
const TIME_ZONE = "America/Chicago";

const timeOf = (item: ContentItem) =>
  item.publishedAt
    ? new Date(item.publishedAt)
        .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: TIME_ZONE })
        .toLowerCase()
    : null;

// As in the feed: an artifact's tags lead to the artifacts page, the rest to the notes tag page
const tagHref = (item: ContentItem, tag: string) =>
  item.type === "artifact" ? `/artifacts?tag=${encodeURIComponent(tag)}` : noteTagHref(tag);

const typeHref = (item: ContentItem) => (item.type === "artifact" ? "/artifacts" : item.type === "post" ? "/posts" : "/notes");

/** An entry's title, as in the feed, with one design's metadata under it. */
function Sample({ item, children }: { item: ContentItem; children: React.ReactNode }) {
  return (
    <div className={styles.sample}>
      <H4 className={styles.sampleTitle}>
        <NextLink href={item.path} className={styles.titleLink}>
          {item.title}
        </NextLink>
      </H4>
      {children}
    </div>
  );
}

/** A: every part its own bar, in one wrapping row. */
function AllBars({ item }: { item: ContentItem }) {
  const time = timeOf(item);
  return (
    <div className={styles.row}>
      <NextLink href={typeHref(item)} className={styles.bar}>
        {item.type}
      </NextLink>
      {time && (
        <NextLink href={item.path} className={styles.bar}>
          {time}
        </NextLink>
      )}
      {item.project && (
        <NextLink href={`/projects/${item.project.slug}`} className={styles.bar}>
          <Box aria-hidden="true" className={styles.icon} />
          {item.project.title}
        </NextLink>
      )}
      {item.tags?.map((tag) => (
        <NextLink key={tag} href={tagHref(item, tag)} className={styles.bar}>
          #{tag}
        </NextLink>
      ))}
    </div>
  );
}

/** B: type, time and project as bars with icons; the tags as a second row of smaller, quieter bars. */
function TwoRows({ item }: { item: ContentItem }) {
  const time = timeOf(item);
  return (
    <div className={styles.rows}>
      <div className={styles.row}>
        <NextLink href={typeHref(item)} className={styles.bar}>
          <FileText aria-hidden="true" className={styles.icon} />
          {item.type}
        </NextLink>
        {time && (
          <NextLink href={item.path} className={styles.bar}>
            <Clock3 aria-hidden="true" className={styles.icon} />
            {time}
          </NextLink>
        )}
        {item.project && (
          <NextLink href={`/projects/${item.project.slug}`} className={styles.bar}>
            <Box aria-hidden="true" className={styles.icon} />
            {item.project.title}
          </NextLink>
        )}
      </div>
      {!!item.tags?.length && (
        <div className={styles.row}>
          {item.tags.map((tag) => (
            <NextLink key={tag} href={tagHref(item, tag)} className={styles.smallBar}>
              #{tag}
            </NextLink>
          ))}
        </div>
      )}
    </div>
  );
}

/** C: one segmented bar for type, time and project, split by thin rules; tags as plain links after it. */
function Segmented({ item }: { item: ContentItem }) {
  const time = timeOf(item);
  return (
    <div className={styles.row}>
      <span className={styles.segments}>
        <NextLink href={typeHref(item)} className={styles.segment}>
          {item.type}
        </NextLink>
        {time && (
          <NextLink href={item.path} className={styles.segment}>
            {time}
          </NextLink>
        )}
        {item.project && (
          <NextLink href={`/projects/${item.project.slug}`} className={styles.segment}>
            <Box aria-hidden="true" className={styles.icon} />
            {item.project.title}
          </NextLink>
        )}
      </span>
      {item.tags?.map((tag) => (
        <NextLink key={tag} href={tagHref(item, tag)} className={styles.tagLink}>
          #{tag}
        </NextLink>
      ))}
    </div>
  );
}

/** D: only the type and the project are bars; the time and tags stay quiet text. */
function FewBars({ item }: { item: ContentItem }) {
  const time = timeOf(item);
  return (
    <div className={styles.row}>
      <NextLink href={typeHref(item)} className={styles.bar}>
        {item.type}
      </NextLink>
      {item.project && (
        <NextLink href={`/projects/${item.project.slug}`} className={styles.bar}>
          <Box aria-hidden="true" className={styles.icon} />
          {item.project.title}
        </NextLink>
      )}
      {time && (
        <NextLink href={item.path} className={styles.quiet}>
          {time}
        </NextLink>
      )}
      {item.tags?.map((tag) => (
        <NextLink key={tag} href={tagHref(item, tag)} className={styles.tagLink}>
          #{tag}
        </NextLink>
      ))}
    </div>
  );
}

/** E: one bar holding all the tags behind a # icon, beside the type, time and project bars. */
function TagsInOne({ item }: { item: ContentItem }) {
  const time = timeOf(item);
  return (
    <div className={styles.row}>
      <NextLink href={typeHref(item)} className={styles.bar}>
        {item.type}
      </NextLink>
      {time && (
        <NextLink href={item.path} className={styles.bar}>
          {time}
        </NextLink>
      )}
      {item.project && (
        <NextLink href={`/projects/${item.project.slug}`} className={styles.bar}>
          <Box aria-hidden="true" className={styles.icon} />
          {item.project.title}
        </NextLink>
      )}
      {!!item.tags?.length && (
        <span className={styles.tagBar}>
          <Hash aria-hidden="true" className={styles.icon} />
          {item.tags.map((tag) => (
            <NextLink key={tag} href={tagHref(item, tag)} className={styles.tagInBar}>
              {tag}
            </NextLink>
          ))}
        </span>
      )}
    </div>
  );
}

/** In the database every markdown or code page is a "page"; the ones under /notes are notes, so they say so. */
const typeLabel = (item: ContentItem) => (item.type === "page" && item.path.startsWith("/notes/") ? "note" : item.type);

/** F: as in an article's byline. The project bar opens that project's notes in the panel; Related opens every note sharing a tag. */
function LikeArticles({ item, nav, related }: { item: ContentItem; nav: NotesNav | null; related: RelatedNote[] }) {
  const time = timeOf(item);
  return (
    <div className={styles.row}>
      <NextLink href={typeHref(item)} className={styles.bar}>
        {typeLabel(item)}
      </NextLink>
      {time && (
        <NextLink href={item.path} className={styles.bar}>
          {time}
        </NextLink>
      )}
      {item.project &&
        (nav ? (
          <NotesBar
            nav={nav}
            triggerClassName={styles.bar}
            trigger={
              <>
                <Box aria-hidden="true" className={styles.icon} />
                {item.project.title}
              </>
            }
          />
        ) : (
          <NextLink href={`/projects/${item.project.slug}`} className={styles.bar}>
            <Box aria-hidden="true" className={styles.icon} />
            {item.project.title}
          </NextLink>
        ))}
      {related.length > 0 && <RelatedPanel item={item} related={related} />}
    </div>
  );
}

const DESIGNS = [
  { id: "a", title: "A: every part a bar", note: "Type, time, project and each tag, all bars in one row.", Meta: AllBars },
  { id: "b", title: "B: two rows", note: "Type, time and project with icons; the tags under them as smaller bars.", Meta: TwoRows },
  { id: "c", title: "C: one segmented bar", note: "Type, time and project share one bar, split by rules; tags as text.", Meta: Segmented },
  { id: "d", title: "D: bars for type and project only", note: "Time and tags stay quiet text after them.", Meta: FewBars },
  { id: "e", title: "E: the tags in one bar", note: "Type, time and project bars, then a single bar of tags behind a #.", Meta: TagsInOne },
];

/** Ways to show a feed entry's type, time, project and tags as bar badges: a test page. */
export default async function FeedMetaBarsPage() {
  const [{ items }, notes] = await Promise.all([
    getHomeFeed(4, "latest", "all").catch(() => ({ items: [] as ContentItem[] })),
    listNotes().catch(() => []),
  ]);
  const navs = new Map(
    await Promise.all(
      [...new Set(items.flatMap((i) => (i.project ? [i.project.slug] : [])))].map(
        async (slug) => [slug, await getProjectNotesNav(slug)] as const,
      ),
    ),
  );

  return (
    <PageLayout hideRelated hideToc>
      <PageHeader
        meta={false}
        intro="Trying the feed's type badge, time, project and tags as the site's bar badges, on the latest few entries."
      />
      <Paragraph>
        Each design shows the same entries with just their titles, so only the metadata differs. The bars are the
        projects page's: a 1.25px inset ring with rounded corners, blue on hover. The current feed is at the bottom.
      </Paragraph>

      {DESIGNS.map(({ id, title, note, Meta }) => (
        <section key={id} className={styles.design}>
          <H2 id={id}>{title}</H2>
          <Muted>{note}</Muted>
          {items.map((item) => (
            <Sample key={item.id} item={item}>
              <Meta item={item} />
            </Sample>
          ))}
        </section>
      ))}

      <section className={styles.design}>
        <H2 id="f">F: like an article's byline</H2>
        <Muted>
          Notes say note. The project bar opens that project's notes in the panel, as on an article; Related opens every
          note sharing one of its tags. No separate tags.
        </Muted>
        {items.map((item) => (
          <Sample key={item.id} item={item}>
            <LikeArticles
              item={item}
              nav={item.project ? (navs.get(item.project.slug) ?? null) : null}
              related={relatedNotes(item, notes)}
            />
          </Sample>
        ))}
      </section>

      <section className={styles.design}>
        <H2 id="current">Current</H2>
        <Muted>The feed as it is now.</Muted>
        <HomeFeed items={items} />
      </section>
    </PageLayout>
  );
}
