// goatboat: 6ba9ef70-d36c-4760-875f-7322137a2cc1
import Image from "next/image";
import NextLink from "next/link";
import { H3, Paragraph } from "@/components/typography";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { Artifact } from "@/components/site/artifact";
import { HoverPreview } from "@/components/site/hover-preview";
import { TagCloudButton } from "@/components/site/tag-cloud";
import { getContentByPath, htmlFile, listContent, type FeedItem } from "@/lib/goatboat";
import { cn } from "@/lib/utils";
import styles from "./page.module.css";

const tagHref = (tag?: string) => (tag ? `/gems?tag=${encodeURIComponent(tag)}` : "/gems");

/**
 * Where an artifact's html file is hosted, for its card's expand button, and its hover video. Each is null when it has
 * none. The list doesn't carry them, so each artifact's own page data is asked, as the arcade does.
 */
async function filesOf(path: string) {
  const page = await getContentByPath(path);
  if (!page || "redirectTo" in page) return { src: null, preview: null };
  return { src: htmlFile(page.item.assets)?.url ?? null, preview: page.item.assets.preview?.url ?? null };
}

/** Every published artifact as a card, filterable by tag. */
export default async function ArtifactsPage({ searchParams }: { searchParams: Promise<{ tag?: string }> }) {
  const { tag } = await searchParams;
  const all = await listContent({ type: "artifact" });
  const tags = [...new Set(all.flatMap((item) => item.tags ?? []))].sort();
  const tagCounts = tags.map((t) => ({ tag: t, count: all.filter((item) => item.tags?.includes(t)).length }));
  const items = tag ? all.filter((item) => item.tags?.includes(tag)) : all;
  const files = await Promise.all(items.map((item) => filesOf(item.path)));

  return (
    <PageLayout hideRelated hideToc>
      <PageHeader />

      {tags.length > 0 && (
        <nav aria-label="Filter by tag" className={styles.filters}>
          <TagCloudButton tags={tagCounts} kind="artifacts" />
          {[undefined, ...tags].map((filter) => (
            <NextLink
              key={filter ?? "all"}
              href={tagHref(filter)}
              aria-current={filter === tag ? "page" : undefined}
              className={cn(styles.filter, filter === tag && styles.filterActive)}
            >
              {filter ?? "all"}
            </NextLink>
          ))}
        </nav>
      )}

      {items.length === 0 ? (
        <Paragraph>{tag ? `Nothing tagged ${tag}.` : "No artifacts yet."}</Paragraph>
      ) : (
        <ul className={styles.grid}>
          {items.map((item, i) => (
            <ArtifactCard key={item.id} item={item} tag={tag} {...files[i]} />
          ))}
        </ul>
      )}
    </PageLayout>
  );
}

function ArtifactCard({
  item,
  tag,
  src,
  preview,
}: {
  item: FeedItem;
  /** The tag the page is filtered to, if any: its chip shows as selected */
  tag?: string;
  src: string | null;
  preview: string | null;
}) {
  const picture = item.cover ? (
    <Image
      src={item.cover.url}
      alt={item.cover.alt ?? ""}
      width={item.cover.width ?? 640}
      height={item.cover.height ?? 360}
      sizes="(min-width: 56rem) 18rem, (min-width: 40rem) calc(50vw - 1.5rem), calc(100vw - 2rem)"
      unoptimized={item.cover.url.endsWith(".svg")}
      className={styles.cover}
    />
  ) : (
    <div className={styles.noCover} />
  );
  const cover = (
    // The title below links to the page too, so the picture's link stays out of the tab order
    <NextLink href={item.path} className={styles.coverLink} tabIndex={-1} aria-hidden="true">
      {picture}
    </NextLink>
  );
  // An artifact with an html file: its picture opens it fullscreen, loading that file right here, with its dock
  const shown = src ? <Artifact src={src} title={item.title} description={item.description} poster={cover} href={item.path} /> : cover;

  return (
    <li className={styles.card}>
      {/* The preview wraps the artifact's open button as well, which lies over the picture and takes the hover */}
      {preview ? <HoverPreview src={preview}>{shown}</HoverPreview> : shown}
      <div className={styles.cardBody}>
        <NextLink href={item.path} className={styles.cardLink}>
          <H3 className={styles.cardTitle}>{item.title}</H3>
          {item.description && <Paragraph className={styles.cardDescription}>{item.description}</Paragraph>}
        </NextLink>
        {/* Outside the link above, since a link can't hold links: each tag filters the page to itself */}
        {item.tags && item.tags.length > 0 && (
          <div className={styles.cardTags}>
            {item.tags.map((t) => (
              <NextLink
                key={t}
                href={tagHref(t)}
                aria-current={t === tag ? "page" : undefined}
                className={styles.cardTag}
              >
                {t}
              </NextLink>
            ))}
          </div>
        )}
      </div>
    </li>
  );
}
