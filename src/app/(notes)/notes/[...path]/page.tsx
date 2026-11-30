import { ContentPage } from "@/components/site/content-page";

// A note from goatboat with no code page; which project it belongs to comes from its row, not its URL
export default async function Page({ params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  return <ContentPage path={`/notes/${path.join("/")}`} />;
}
