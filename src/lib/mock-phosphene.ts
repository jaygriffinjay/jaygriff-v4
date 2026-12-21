import type { PostComment, PostInfo, ReleaseEntry } from "@/components/site/post-feed";
import type { Release } from "@/components/site/work-parts";
import { noAssets, type ContentItem } from "@/lib/goatboat";
import { asPosted, day, file, mock } from "@/lib/mock-content";

// Phosphene, the project and the gem, with posts and comments made up around them, for the mock work pages
// (/notes/mock-project-page, /notes/mock-gem-page, /notes/mock-note-page). The gem, the project, the notes and the pictures
// are real; the posts, my words on them, the comments, the second release and the gem being part of two projects are
// not.

/** The projects the gem is part of: its own, and Gems. */
export const GEM_PROJECTS = [
  { slug: "phosphene", title: "Phosphene" },
  { slug: "gems", title: "Gems" },
];

/** My words on the gem, and on the project. */
export const GEM_WORDS =
  "I wanted to see chaotic formulas drawn as light, and whether a browser could render them at print size. It can: some of these are on my wall now.";
export const PROJECT_WORDS =
  "I wanted to see chaotic formulas drawn as light, at print size, in a browser. This is where that lives now, and where I'll post what comes out of it.";

/** The notes about Phosphene (its issues), the Gems note on hosting it, and other Gems notes. */
export const PHOSPHENE_NOTES = [
  "/notes/phosphene-video-mode",
  "/notes/phosphene-save-videos",
  "/notes/phosphene-library-in-hosted-frame",
  "/notes/phosphene-mobile-layout",
  "/notes/phosphene-more-simulations",
];
export const HOSTING_NOTE = "/notes/gems-multi-file-apps";
export const GEMS_NOTES = ["/notes/vibecoding-plasma-cosmos-evolution", "/notes/artifact-storage-and-fonts-hosting"];

/** Other gems, in the Gems project and sharing Phosphene's tags (webgpu, generative-art). */
export const OTHER_GEMS = ["/gems/plasma-cosmos", "/gems/million-particles", "/gems/pocket-galaxy", "/gems/gpu-terrarium"];

/** Phosphene's releases, newest first: its first version (what it shipped with, from its description), and a made-up
 * second that closes two of its real issues. */
export const RELEASES: Release[] = [
  {
    version: "0.2",
    day: day(20),
    words: "Videos at last. Record a few seconds while you play with the settings, and keep them.",
    added: ["A video mode: clips of 1 to 10 seconds, recorded while the settings change"],
    fixed: [
      { text: "Phosphene can't record video", issue: "/notes/phosphene-video-mode" },
      { text: "Phosphene has nowhere to save videos", issue: "/notes/phosphene-save-videos" },
    ],
  },
  {
    version: "0.1",
    day: day(6),
    words: "The first version: pictures of light from chaotic simulations, drawn on your graphics card.",
    added: ["Twelve formulas", "Live drift", "Mosaics", "Saves up to 8K"],
    fixed: [],
  },
];

/** The comments on each post, by its key. */
const THREADS: Record<string, PostComment[]> = {
  "2026-12-16-gems": [{ by: "Sam", day: "Dec 17", text: "Lost an hour to this already." }],
  "2026-12-18-gems": [
    {
      by: "Alex",
      day: "Dec 18",
      text: "The mosaics are the best part.",
      replies: [{ by: "me", day: "Dec 18", text: "Agreed. Nine at once is where it gets fun." }],
    },
  ],
  "project-phosphene": [
    {
      by: "Alex",
      day: "Dec 19",
      text: "This is beautiful. Will there be prints?",
      replies: [{ by: "me", day: "Dec 19", text: "Working on it!" }],
    },
    { by: "Sam", day: "Dec 20", text: "Bookmarked." },
  ],
  "release-phosphene-0.2": [{ by: "Sam", day: "Dec 20", text: "Finally! Made a clip of the mosaics already." }],
  "2026-12-20-media": [
    {
      by: "Alex",
      day: "Dec 20",
      text: "The pale blue one would look great on a wall.",
      replies: [{ by: "me", day: "Dec 20", text: "That's the one I'm framing." }],
    },
  ],
  "note-gems-multi-file-apps": [
    {
      by: "Sam",
      day: "Dec 8",
      text: "Does moving to multiple files fix the library not saving in the frame?",
      replies: [{ by: "me", day: "Dec 8", text: "Yes: it gets its own origin, so it can use storage again." }],
    },
  ],
};

/** A post's comments, for PostFeed. */
export const commentsFor = (post: PostInfo) => THREADS[post.key] ?? [];

/** The comments of these posts, in order, each saying which post it was left on, as a link that opens it. */
export const gathered = (posts: { key: string; label: string }[]) =>
  posts.flatMap(({ key, label }) => (THREADS[key] ?? []).map((comment) => ({ ...comment, on: { post: key, label } })));

// Pictures for a post of prints: three of the stock renders (tagged stock in the library), each on dark navy, as the
// post is about the blues
const PRINTS = [
  file(1, "https://assets.jaygriff.com/img/ccce416bb72367ac.png", 3840, 2160),
  file(2, "https://assets.jaygriff.com/img/4e87faa30bf8a047.png", 3840, 2160),
  file(3, "https://assets.jaygriff.com/img/7714dff787bdb690.png", 3840, 2160),
];

// The gem's mosaics, for the post about them: nine renders, each on its own colours
const MOSAIC = file(4, "https://assets.jaygriff.com/img/45205977dc4897cb.png", 3840, 2160, { role: "thumbnail" });

/** The posts, from goatboat's entries (`items`): the gem's two, the project's start, and a post of prints. */
export function phosphenePosts(items: ContentItem[]) {
  const byPath = new Map(items.map((item) => [item.path, item]));
  const gem = byPath.get("/gems/phosphene");
  const project = items.find((i) => i.projectCard && i.path.split("/").at(-1) === "phosphene");
  const only = (list: (ContentItem | null | undefined)[]) => list.filter((i): i is ContentItem => !!i);

  const gemPosts = only([
    // posted again: its own id, as two posts of one gem are two entries on the wall; and its own picture, the mosaics
    // it's about, so it doesn't look like the first post again
    asPosted(gem, 18, "Phosphene's mosaics: nine pictures at once, each on its own colours.", {
      id: `${gem?.id}-again`,
      ...(gem && { assets: { ...gem.assets, thumbnail: MOSAIC } }),
    }),
    asPosted(gem, 16, "The first gem out of Phosphene."),
  ]);
  const prints = mock({
    id: "phosphene-prints",
    type: "image",
    title: "Prints",
    publishedAt: day(20),
    inMyOwnWords: "Printed a few. The blues came out deeper than on screen.",
    assets: { ...noAssets, gallery: PRINTS },
  });
  const started = asPosted(project, 19, PROJECT_WORDS);
  // the releases, as posts: my words on each, and its notes; each leads to the project's page, where they're listed
  const [latest, first] = RELEASES.map(
    (release): ReleaseEntry => ({
      ...mock({
        id: `phosphene-release-${release.version}`,
        type: "post",
        title: `Phosphene ${release.version}`,
        path: "/notes/mock-project-page",
        publishedAt: release.day,
        inMyOwnWords: release.words,
      }),
      release: { ...release, name: "Phosphene" },
    }),
  );
  return {
    gem,
    project,
    gemPosts: only([latest, ...gemPosts, first]),
    prints,
    started,
    projectPosts: only([latest, prints, started, ...gemPosts, first]),
  };
}
