import { notFound, permanentRedirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { ArticleHeader, titleDots } from "@/components/site/page-header";
import { MarkdownRenderer } from "@/components/markdown/MarkdownRenderer";
import { Artifact } from "@/components/site/artifact";
import { ChildPages } from "@/components/site/child-pages";
import { ReportArtifact } from "@/components/site/mobile-menu";
import { PageLayout } from "@/components/site/page-layout";
import { PageToc } from "@/components/site/page-toc";
import { getContentByPath, htmlFile } from "@/lib/goatboat";
import { menuArtifact } from "@/lib/menu";
import { isDocsPath, isVisible } from "@/lib/page-meta";
import { slugifyHeading } from "@/lib/slugify-heading";
import styles from "./content-page.module.css";

// The page shows the row's title, so a leading "# Title" in the body would repeat it
const withoutLeadingTitle = (body: string) => body.replace(/^\s*#\s+[^\n]*\n?/, "");

/** A markdown page from goatboat, found by its path. Rendered by the (site) and (notes) catch-alls. */
export async function ContentPage({ path }: { path: string }) {
  const result = await getContentByPath(path);
  if (!result) notFound();
  if ("redirectTo" in result) permanentRedirect(result.redirectTo);

  const { item } = result;
  if (!isVisible(item)) notFound();
  const file = item.type === "artifact" ? htmlFile(item.assets) : null;
  // An artifact's page is its description and the artifact itself; its body only said the description again, so it isn't shown
  const body = item.type === "artifact" ? null : item.body;
  const toc = body ? item.toc : null;
  const inMenu = item.type === "artifact" ? await menuArtifact(item) : null;

  return (
    <PageLayout
      aside={
        toc?.length ? (
          // In the notes layout the contents only fit beside the article on a wider screen; below that, the button
          <PageToc title={item.title} entries={toc} collapseBelow={isDocsPath(path) ? "rail" : "wide"} />
        ) : undefined
      }
      asideOnMobile="top"
    >
      {inMenu && <ReportArtifact card={inMenu.card} section={inMenu.section} />}
      {item.status !== "published" && (
        <Badge variant="outline" className={styles.draft}>
          {item.status} · only visible in local dev
        </Badge>
      )}
      {/* the same header as code pages. Only an article gets the byline: a page with a body, or a post or link. An
          index like /posts, which only lists its children, isn't one */}
      <ArticleHeader
        title={item.title}
        titleId={slugifyHeading(item.title)}
        intro={item.description}
        byline={item.body || item.type !== "page" ? item : null}
        dots={titleDots(path)}
        ownWords={item.inMyOwnWords}
      />
      {file && <Artifact src={file.url} title={item.title} description={item.description} size="lg" />}
      {body && <MarkdownRenderer source={withoutLeadingTitle(body)} images={item.images} />}
      <ChildPages />
    </PageLayout>
  );
}
