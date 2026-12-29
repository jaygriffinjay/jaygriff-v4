// goatboat: f3b89ac6-3d89-4f36-9181-47ac5fb382dc
import NextLink from "next/link";
import { Aside } from "@/components/site/aside";
import { MediaGallery, type GalleryItem } from "@/components/site/media-gallery";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { CapsLabel, Paragraph } from "@/components/typography";
import { getHomeFeed, htmlFile, leadPicture, type ContentItem } from "@/lib/goatboat";
import { PAINTING } from "@/lib/site-images";
import { FeedTester, type Entry } from "./feed-tester";
import { Changes, Games, Heading, Quoted, Words } from "./parts";
import styles from "./page.module.css";

// Real pictures from the library, for the picture entries
const DRAWING: GalleryItem = { kind: "image", src: PAINTING, alt: "A drawing in Paint", width: 1280, height: 722 };
const APPS: GalleryItem[] = [
  { kind: "image", src: "https://assets.jaygriff.com/img/44a2343dc9d298ad.png", alt: "An app", width: 1280, height: 1333 },
  { kind: "image", src: "https://assets.jaygriff.com/img/45205977dc4897cb.png", alt: "Nine attractors", width: 3840, height: 2160 },
  { kind: "image", src: "https://assets.jaygriff.com/img/be92e4a76210adf8.png", alt: "The v4 logo", width: 3840, height: 2160 },
];

// Three days, so the entries fall as they would in a real week
const MONDAY = "Monday, December 28";
const SUNDAY = "Sunday, December 27";
const FRIDAY = "Friday, December 25";

/** The mock feed. Every word said in the first person here is a stand-in */
function entriesFrom(items: ContentItem[]): Entry[] {
  const at = (path: string) => items.find((item) => item.path === path);
  const article = at("/notes/ai-writing-data-sovereignty");
  const note = at("/notes/how-i-split-a-session-into-commits");
  const games = items
    .filter((item) => item.tags?.includes("browser-games") && leadPicture(item.assets) && htmlFile(item.assets))
    .slice(0, 6);

  return [
    {
      id: "release",
      kind: "release",
      day: MONDAY,
      children: (
        <>
          <Words thing={{ title: "jaygriff.com has a proper menu", href: "/projects/jaygriff-v4" }}>
            I wanted one place that shows you everything I make, not a list of links, so each section opens to the real
            thing and you can play a game without leaving it.
          </Words>
          <Changes
            items={[
              "Hover a link in the navbar to see what's in it",
              "The resume is a sheet of paper, with a PDF",
              "Browser support and three other articles moved into the notes",
            ]}
          />
        </>
      ),
    },
    {
      id: "thought",
      kind: "thought",
      day: MONDAY,
      children: (
        <Words>
          Tried four thicker versions of the × that closes my menu. Pointed won, then bold won, then pointed won again.
        </Words>
      ),
    },
    {
      id: "quote",
      kind: "quote",
      day: MONDAY,
      children: (
        <>
          <Quoted by="Edsger W. Dijkstra" from="EWD 498" href="https://www.cs.utexas.edu/~EWD/ewd04xx/EWD498.PDF">
            Simplicity is prerequisite for reliability.
          </Quoted>
          <Words>I think of this one whenever a component starts growing options.</Words>
        </>
      ),
    },
    ...(article
      ? [
          {
            id: "article",
            kind: "article" as const,
            day: SUNDAY,
            children: (
              <>
                <Heading href={article.path} big>
                  {article.title}
                </Heading>
                <Words>
                  Most of what I write with AI sits in chat histories I can't search, move or keep. This is what I think
                  a writer's own setup should look like instead.
                </Words>
              </>
            ),
          },
        ]
      : []),
    {
      id: "link",
      kind: "link",
      day: SUNDAY,
      children: (
        <Words
          thing={{
            title: "Simon Willison's Weblog",
            href: "https://simonwillison.net/",
            from: { name: "Lobsters", href: "https://lobste.rs/" },
          }}
        >
          The blog that convinced me a feed can hold anything, as long as the person posting says why it's there. The
          links are never bare.
        </Words>
      ),
    },
    {
      id: "gallery",
      kind: "gallery",
      day: SUNDAY,
      children: (
        <>
          <Words>Some pictures from the week: an app made from one prompt, nine attractors, and a logo.</Words>
          <MediaGallery items={APPS} />
        </>
      ),
    },
    {
      id: "social",
      kind: "social",
      day: SUNDAY,
      children: (
        <Words
          thing={{
            title: "What does your personal site run on?",
            href: "https://news.ycombinator.com/",
            from: { name: "Hacker News", href: "https://news.ycombinator.com/" },
          }}
        >
          A CMS I wrote for agents. They can propose any change they like, and nothing goes live until I approve it. Sounds
          slow, but reviewing a good proposal takes seconds.
        </Words>
      ),
    },
    {
      id: "games",
      kind: "game",
      day: FRIDAY,
      children: (
        <>
          <Words thing={{ title: "Six new games", href: "/games" }}>
            Small ones, for a slow evening. If you only try one, try Weave.
          </Words>
          <Games items={games} />
        </>
      ),
    },
    {
      id: "mini",
      kind: "mini",
      day: FRIDAY,
      children: (
        <>
          <Heading>Scale the page, don't rearrange it</Heading>
          <Words>
            {`I wanted my resume to look like paper on a phone. My first try shrank the text and let the lines wrap, which is what websites are supposed to do, and it stopped looking like a resume.

Paper doesn't reflow. So the page is always laid out at full letter size, and then the finished thing is scaled down as one piece. The text gets tiny, but every line is where you'd expect it, and you can pinch to zoom.

Sometimes the right responsive design is none.`}
          </Words>
        </>
      ),
    },
    {
      id: "image",
      kind: "image",
      day: FRIDAY,
      children: (
        <>
          <Words>Drawn in Paint with no plan. Still my favourite thing I've made with a mouse.</Words>
          <MediaGallery items={[DRAWING]} />
        </>
      ),
    },
    ...(note
      ? [
          {
            id: "note",
            kind: "note" as const,
            day: FRIDAY,
            children: (
              <Words thing={{ title: note.title, href: note.path }}>
                I let a session run until it had touched 22 files. Pulling it apart into commits taught me more than the
                code did.
              </Words>
            ),
          },
        ]
      : []),
  ];
}

/** A test page: every kind of thing the home feed might hold, in one feed. */
export default async function FeedTypesPage() {
  const { items } = await getHomeFeed(400, "latest", "all").catch(() => ({ items: [] as ContentItem[] }));
  const notes = items.filter(({ path, projectCard }) => path.startsWith("/notes/") && !projectCard).slice(0, 4);

  return (
    <PageLayout
      siteFrame
      hideRelated
      hideToc
      asideOnMobile="bottom"
      stickyAside={false}
      aside={
        <Aside>
          <section className={styles.workshop}>
            <CapsLabel>From the workshop</CapsLabel>
            <ul className={styles.notes}>
              {notes.map(({ id, path, title }) => (
                <li key={id}>
                  <NextLink href={path} className={styles.note}>
                    {title}
                  </NextLink>
                </li>
              ))}
            </ul>
            <NextLink href="/notes" className={styles.note}>
              All notes
            </NextLink>
          </section>
        </Aside>
      }
    >
      <PageHeader title="Feed types" intro="Every kind of thing the home feed might hold, together in one feed." />
      <Paragraph>
        One rule holds these together: here's a thing, then what I have to say about it, in one breath. The thing is
        linked at the start of the sentence, with where I found it after it in gray, and anything big comes underneath.
        Pick a look, or one kind on its own. The words are stand-ins, and so are the Hacker News thread and finding
        that link on Lobsters. The games, notes, pictures, link and quote are real.
      </Paragraph>
      <FeedTester entries={entriesFrom(items)} />
    </PageLayout>
  );
}
