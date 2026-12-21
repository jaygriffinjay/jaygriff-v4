// goatboat: 7c3e1520-c1f6-423f-b92b-6171e70a6d91
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { PostFeed, type PostComment, type PostInfo } from "@/components/site/post-feed";
import { H2, Paragraph } from "@/components/typography";
import { getHomeFeed, noAssets, type ContentItem } from "@/lib/goatboat";
import { asPosted, day, file, mock } from "@/lib/mock-content";
import { PAINTING, PORTRAIT } from "@/lib/site-images";

// Every case of the home feed's wall of posts, mocked: what each post says and holds, its words, its day, which
// project it belongs to and its comments are written here, so each case exists on purpose. Only the files (pictures,
// games, videos) are real, borrowed from goatboat's pages by path, so the posts look and play as real ones do.

// Library files no page here borrows: a tall page screenshot, a squarer one, and a short screen recording
const TALL = file(3, "https://assets.jaygriff.com/img/6d2f307f9c019af8.png", 1280, 2415, {
  caption: "A gallery app made from one prompt.",
});
const SQUARISH = file(4, "https://assets.jaygriff.com/img/44a2343dc9d298ad.png", 1280, 1333);
const RECORDING = file(5, "https://assets.jaygriff.com/img/c2b0d0aeaf1a756c.mp4", 960, 540, {
  kind: "video",
  alt: "Plasma Cosmos animating",
  posterUrl: "https://assets.jaygriff.com/img/82d877c8b1fd61e5.png",
});
const PAINTING_FILE = file(1, PAINTING, 1280, 722, { caption: "Drawn in Paint, with no plan." });
const PORTRAIT_FILE = file(2, PORTRAIT, 1254, 1254);

// The sections that hold my writing, standing in for written posts until there are some
const WRITING_SECTIONS = new Set(["thoughts-on-ai", "personal"]);

/** The cases, section by section, from goatboat's pages (`pool`, by path) and the mocks above. */
function cases(pool: ContentItem[]) {
  const byPath = new Map(pool.map((item) => [item.path, item]));
  const project = (slug: string) => pool.find((i) => i.projectCard && i.path.split("/").at(-1) === slug);

  const real = asPosted;
  /** Gems by path, all posted on one day, the first carrying my words. */
  const gems = (date: number, words: string | null, paths: string[], more: Partial<ContentItem> = {}) =>
    paths.map((path, i) => real(byPath.get(path), date, i === 0 ? words : null, more));
  const writing = pool.filter((i) => !i.projectCard && i.section && WRITING_SECTIONS.has(i.section.slug));
  const phosphene = { slug: "phosphene", title: "Phosphene" };
  const only = (items: (ContentItem | null | undefined)[]) => items.filter((i): i is ContentItem => !!i);

  return {
    projects: only([
      real(
        project("phosphene"),
        19,
        "I wanted to see chaotic formulas drawn as light, at print size, in a browser. This is where that lives now, and where I'll post what comes out of it.",
      ),
      real(project("runeshift"), 18, null),
      real(project("food-math"), 17, "A project whose picture I haven't made yet.", { assets: noAssets }),
    ]),
    gems: only([
      ...gems(16, "The first gem out of Phosphene. Some of these are on my wall now.", ["/gems/phosphene"], {
        project: phosphene,
      }),
      ...gems(15, null, ["/gems/claude-week"]),
      ...gems(14, "Two quiet ones for a slow evening.", ["/gems/blocks", "/gems/chroma"]),
      ...gems(13, null, ["/gems/kite-gusts", "/gems/lane-squeeze", "/gems/orbit-turret", "/gems/spellstorm"]),
      ...gems(
        12,
        "Seven more small games, all made on the game SDK I'm building. Each one was also a round of working out how to prompt a model for games that feel good to play.",
        [
          "/gems/mosaic",
          "/gems/weave",
          "/gems/hush",
          "/gems/pour",
          "/gems/gradient",
          "/gems/echo-pairs",
          "/gems/comet-chase",
        ],
      ),
      ...gems(11, "A shelf of 3D experiments from one weekend.", [
        "/gems/fungarium",
        "/gems/specimen-cabinet",
        "/gems/model-shelf",
        "/gems/three-houses",
      ]),
    ]),
    media: [
      mock({
        id: "one-picture",
        type: "image",
        title: "One picture",
        publishedAt: day(10),
        inMyOwnWords: "Found this on an old hard drive. Still my favourite thing I've made with a mouse.",
        assets: { ...noAssets, gallery: [PAINTING_FILE] },
      }),
      mock({
        id: "tall-picture",
        type: "image",
        title: "A tall picture",
        publishedAt: day(9),
        assets: { ...noAssets, gallery: [TALL] },
      }),
      mock({
        id: "four-pictures",
        type: "image",
        title: "Four pictures",
        publishedAt: day(8),
        inMyOwnWords: "Some pictures from the week: a drawing, a run, and two apps made from one prompt each.",
        assets: { ...noAssets, gallery: [PAINTING_FILE, PORTRAIT_FILE, SQUARISH, TALL] },
      }),
      mock({
        id: "one-video",
        type: "image",
        title: "One video",
        publishedAt: day(7),
        inMyOwnWords: "Seven seconds of Plasma Cosmos, since a still doesn't do it justice.",
        assets: { ...noAssets, gallery: [RECORDING] },
      }),
      mock({
        id: "picture-and-video",
        type: "image",
        title: "A picture and a video",
        publishedAt: day(6),
        assets: { ...noAssets, gallery: [PAINTING_FILE, RECORDING] },
      }),
    ],
    links: [
      mock({
        id: "simon",
        type: "link",
        title: "Simon Willison's Weblog",
        publishedAt: day(5),
        inMyOwnWords: "The blog that got me thinking about how a feed should say what each thing is.",
        link: {
          contentId: "simon",
          targetUrl: "https://simonwillison.net/",
          targetTitle: "Simon Willison's Weblog",
          viaUrl: null,
          viaName: null,
        },
      }),
      mock({
        id: "with-picture",
        type: "link",
        title: "A link with a picture",
        publishedAt: day(4),
        inMyOwnWords: "A link whose page has a picture of its own, shown on its card.",
        assets: { ...noAssets, thumbnail: SQUARISH },
        link: {
          contentId: "with-picture",
          targetUrl: "https://picsum.photos/",
          targetTitle: "Lorem Picsum",
          viaUrl: null,
          viaName: null,
        },
      }),
      mock({
        id: "no-words",
        type: "link",
        title: "A link alone",
        publishedAt: day(3),
        link: {
          contentId: "no-words",
          targetUrl: "https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API",
          targetTitle: "View Transition API",
          viaUrl: null,
          viaName: null,
        },
      }),
    ],
    writing: only([
      real(writing[0], 2, "Most of what I write with AI lives in chat histories I can't search or keep. Here's what I think a writer's own setup should look like instead.", {
        type: "post",
      }),
      real(writing[1], 1, null, { type: "post" }),
    ]),
    notes: only([real(byPath.get("/notes/history") ?? pool.find((i) => i.path.endsWith("/history")), 0, null)]),
  };
}

/** Mocked comments, by post: none on most; mine alone; mine with a visitor's; and a long one. */
const COMMENTS: Record<string, PostComment[]> = {
  "project-phosphene": [
    { by: "me", day: "Dec 19", text: "First prints arrived today. The blues came out deeper than on screen." },
    { by: "Sam", day: "Dec 20", text: "Which formula is the one on the left? I'd love to try it." },
    { by: "me", day: "Dec 20", text: "I'll put the formula for each one on its page." },
  ],
  "2026-12-12-games": [{ by: "me", day: "Dec 13", text: "If you only try one, try Weave. It's the one I keep reopening." }],
  "2026-12-08-media": [
    {
      by: "Alex",
      day: "Dec 9",
      text: "The drawing is great. I spent a whole summer making things like this in Paint and never kept any of them. Do you remember what you were going for, or did it just happen one line at a time? Either way it holds up.",
    },
  ],
  "link-simon": [{ by: "me", day: "Dec 5", text: "His link blog is the part I read most." }],
};
const commentsFor = (post: PostInfo) => COMMENTS[post.key] ?? [];

export default async function PostLabPage() {
  const { items } = await getHomeFeed(400, "latest", "all").catch(() => ({ items: [] as ContentItem[] }));
  const c = cases(items);

  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        Every case of the home feed's wall of posts in one place, mocked, to work on each one on purpose: what a post
        holds, whether I've written my words, which project it belongs to, and its comments. The pictures, games and
        videos are real files; everything else is made up here. Open any post to see it in the viewer.
      </Paragraph>

      <H2>Projects</H2>
      <Paragraph>With my words, without them, and without a picture.</Paragraph>
      <PostFeed items={c.projects} commentsFor={commentsFor} />

      <H2>Gems and games</H2>
      <Paragraph>
        One gem with my words (Phosphene's, filed under the Phosphene project), one without, then sets: two games, four,
        seven (more than the six tiles), and a set of gems that aren't games.
      </Paragraph>
      <PostFeed items={c.gems} commentsFor={commentsFor} />

      <H2>Images and videos</H2>
      <Paragraph>One picture, one tall one, four together, one video, and a picture with a video.</Paragraph>
      <PostFeed items={c.media} commentsFor={commentsFor} />

      <H2>Links</H2>
      <Paragraph>With my words, with a picture of its own, and alone.</Paragraph>
      <PostFeed items={c.links} commentsFor={commentsFor} />

      <H2>Writing</H2>
      <Paragraph>Two of my pages standing in for written posts, one with my words and one without.</Paragraph>
      <PostFeed items={c.writing} commentsFor={commentsFor} />

      <H2>Notes</H2>
      <Paragraph>A note picked to show on the home feed.</Paragraph>
      <PostFeed items={c.notes} commentsFor={commentsFor} />
    </PageLayout>
  );
}
