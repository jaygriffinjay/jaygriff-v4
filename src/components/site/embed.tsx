import { getContentByPath, htmlFile } from "@/lib/goatboat";
import { ArtifactEmbed } from "./artifact-embed";

// The site's own hosts: a URL on one of them names one of its pages
const SITE_HOSTS = new Set(["jaygriff.com", "www.jaygriff.com"]);

/** The artifact a URL names, if it's one of the site's artifact pages with an html file and a picture for its card. */
async function artifactAt(url: URL) {
  if (!SITE_HOSTS.has(url.hostname)) return null;
  const found = await getContentByPath(url.pathname.replace(/\/$/, "") || "/");
  // a page that moved is followed once, to where it is now
  const page = found && "redirectTo" in found ? await getContentByPath(found.redirectTo) : found;
  if (!page || "redirectTo" in page || page.item.type !== "artifact") return null;
  const { item } = page;
  const html = htmlFile(item.assets);
  const picture = item.assets.thumbnail;
  if (!html || !picture) return null;
  return { src: html.url, path: item.path, title: item.title, description: item.description, picture };
}

/**
 * A bare URL alone in its paragraph, embedded by what it names (remarkEmbeds marks it). For now that's one of the
 * site's artifacts, as a card that plays it; anything else, or an artifact that can't be found, is `fallback`: the
 * link, in its paragraph, as any other renderer shows it.
 */
export async function Embed({ href, fallback }: { href: string; fallback: React.ReactNode }) {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return fallback;
  }
  const artifact = await artifactAt(url);
  return artifact ? <ArtifactEmbed {...artifact} /> : fallback;
}
