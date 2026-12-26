// goatboat: 261a3c4f-ae13-4880-8712-88f7b0971430
import { ArtifactArcade, type ArcadeItem } from "@/components/site/artifact-arcade";
import { listContent } from "@/lib/goatboat";

/** Every published artifact with its html file and screenshot, newest first. */
async function artifacts() {
  const feed = await listContent({ type: "artifact" });
  return feed.flatMap((item): ArcadeItem[] => {
    const src = item.html;
    if (!src) return [];
    return [
      {
        id: item.id,
        slug: item.slug,
        path: item.path,
        title: item.title,
        description: item.description,
        tags: item.tags ?? [],
        thumbnail: item.cover?.url ?? null,
        src,
      },
    ];
  });
}

export default async function ArcadePage() {
  return <ArtifactArcade items={await artifacts()} />;
}
