// goatboat: 6f27efa5-287e-416b-af71-f27cdd59b7a0
import Image from "next/image";
import NextLink from "next/link";
import { Artifact } from "@/components/site/artifact";
import { NoteCards } from "@/components/site/note-cards";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { PageTabs } from "@/components/site/page-tabs";
import { CommentList, PostFeed, type PostComment, type PostInfo } from "@/components/site/post-feed";
import { StageTag } from "@/components/site/project-stage";
import { H2, H3, H4, Lead, Muted, Paragraph } from "@/components/typography";
import { formatDate } from "@/lib/dates";
import { getHomeFeed, htmlFile, leadPicture, noAssets, type ContentItem } from "@/lib/goatboat";
import { asPosted, day, file, mock } from "@/lib/mock-content";
import { PORTRAIT } from "@/lib/site-images";
import styles from "./page.module.css";

// A work's own page and a project's page as they could be once posts and comments are real, in one anatomy: what's
// attached directly first and whole (the projects it's part of, my words, its posts, its notes, what people said),
// then what's reached through its projects or tags, lighter (see more). Posts and notes are kept apart, so a pile of
// notes never buries the posts. Mocked: the posts, my words, the comments and which projects the gem is part of; the
// gem, the projects, the notes and the pictures are real.

/** The comments on each post, by its key. */
const THREADS: Record<string, PostComment[]> = {
  "2026-12-16-gems": [{ by: "Sam", day: "Dec 17", text: "Lost an hour to this already." }],
  "2026-12-18-gems": [
    { by: "Alex", day: "Dec 18", text: "The mosaics are the best part." },
    { by: "me", day: "Dec 18", text: "Agreed. Nine at once is where it gets fun." },
  ],
  "project-phosphene": [
    { by: "Alex", day: "Dec 19", text: "This is beautiful. Will there be prints?" },
    { by: "me", day: "Dec 19", text: "Working on it!" },
  ],
  "2026-12-20-media": [{ by: "Alex", day: "Dec 20", text: "The one in the middle of the grid would look great on a wall." }],
};
const commentsFor = (post: PostInfo) => THREADS[post.key] ?? [];

/** The comments of these posts, in order, each saying which post it was left on (its key in this tab, `scope`). */
const gathered = (scope: string, posts: { key: string; label: string }[]) =>
  posts.flatMap(({ key, label }) =>
    (THREADS[key] ?? []).map((comment) => ({ ...comment, on: { post: `${scope}-${key}`, label } })),
  );

// Pictures from Phosphene, for a mocked post of prints: a grid of them, its logo, and the editor
const PRINTS = [
  file(1, "https://assets.jaygriff.com/img/45205977dc4897cb.png", 3840, 2160, { caption: "Nine of them, side by side." }),
  file(2, "https://assets.jaygriff.com/img/84066db0b7ee0af8.png", 7680, 4320),
  file(3, "https://assets.jaygriff.com/img/53ae550fd9e84e3a.png", 2560, 1440, { caption: "Where they're made." }),
];

// The notes about Phosphene (its issues), and the Gems notes that touch it
const PHOSPHENE_NOTES = [
  "/notes/phosphene-video-mode",
  "/notes/phosphene-save-videos",
  "/notes/phosphene-library-in-hosted-frame",
  "/notes/phosphene-mobile-layout",
  "/notes/phosphene-more-simulations",
];
const GEMS_NOTES_ON_PHOSPHENE = ["/notes/gems-multi-file-apps"];
const GEMS_NOTES = ["/notes/vibecoding-plasma-cosmos-evolution", "/notes/artifact-storage-and-fonts-hosting"];
// Other gems: in the Gems project, and sharing Phosphene's tags (webgpu, generative-art)
const OTHER_GEMS = ["/gems/plasma-cosmos", "/gems/million-particles", "/gems/pocket-galaxy", "/gems/gpu-terrarium"];

/** A page as a card in a grid: its picture, title, line and day. An artifact's opens it, as on /gems. */
const card = (item: ContentItem) => {
  const picture = leadPicture(item.assets);
  return {
    path: item.path,
    title: item.title,
    description: item.projectCard?.tagline ?? item.description,
    publishedAt: item.publishedAt,
    cover: picture
      ? { contentId: item.id, url: picture.url, alt: null, width: picture.width, height: picture.height }
      : null,
    html: htmlFile(item.assets)?.url ?? null,
  };
};

/** Notes as rows: the day, the title (a link), and its line, with the section it's in. */
function NoteRows({ notes }: { notes: ContentItem[] }) {
  return (
    <ul className={styles.notes}>
      {notes.map((note) => (
        <li key={note.path} className={styles.note}>
          <span className={styles.noteDay}>{note.publishedAt && formatDate(note.publishedAt)}</span>
          <span className={styles.noteText}>
            <NextLink href={note.path} className={styles.noteTitle}>
              {note.title}
            </NextLink>
            {note.description && <span className={styles.noteLine}>{note.description}</span>}
          </span>
          {note.section && <span className={styles.noteSection}>{note.section.title}</span>}
        </li>
      ))}
    </ul>
  );
}

/** My words on a work: my face beside them. */
function OwnWords({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.ownWords}>
      <Image src={PORTRAIT} alt="" width={64} height={64} className={styles.ownFace} />
      <p className={styles.ownText}>{children}</p>
    </div>
  );
}

/** The projects a work is part of, as chips leading to each. */
function PartOf({ projects }: { projects: { slug: string; title: string }[] }) {
  return (
    <div className={styles.partOf}>
      <span className={styles.partOfLabel}>Part of</span>
      {projects.map((project) => (
        <NextLink key={project.slug} href={`/projects/${project.slug}`} className={styles.chip}>
          {project.title}
        </NextLink>
      ))}
    </div>
  );
}

export default async function WorkPagesPage() {
  const { items } = await getHomeFeed(400, "latest", "all").catch(() => ({ items: [] as ContentItem[] }));
  const byPath = new Map(items.map((item) => [item.path, item]));
  const only = (list: (ContentItem | null | undefined)[]) => list.filter((i): i is ContentItem => !!i);
  const pages = (paths: string[]) => only(paths.map((path) => byPath.get(path)));
  const projectOf = (slug: string) => items.find((i) => i.projectCard && i.path.split("/").at(-1) === slug);

  const gem = byPath.get("/gems/phosphene");
  const project = projectOf("phosphene");
  const parts = [
    { slug: "phosphene", title: "Phosphene" },
    { slug: "gems", title: "Gems" },
  ];

  // the posts, by who holds them: the gem's own (it's in them), and the project's (its start, the gem's, the prints)
  const gemPosts = only([
    // posted again: its own id, as two posts of one gem are two entries on the wall
    asPosted(gem, 18, "Phosphene's mosaics: nine pictures at once, each on its own colours.", {
      id: `${gem?.id}-again`,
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
  const started = asPosted(
    project,
    19,
    "I wanted to see chaotic formulas drawn as light, at print size, in a browser. This is where that lives now.",
  );
  const projectPosts = only([prints, started, ...gemPosts]);
  const gemFile = gem ? htmlFile(gem.assets) : null;
  const hero = project ? leadPicture(project.assets) : null;

  const gemPage = gem ? (
    <div className={styles.mock}>
      {/* the work */}
      <H2>{gem.title}</H2>
      {gem.description && <Lead>{gem.description}</Lead>}
      <PartOf projects={parts} />
      {gemFile && <Artifact src={gemFile.url} title={gem.title} description={gem.description} size="lg" />}
      <OwnWords>
        I wanted to see chaotic formulas drawn as light, and whether a browser could render them at print size. It
        can: some of these are on my wall now.
      </OwnWords>

      {/* what's attached to it directly */}
      <H3>Posts</H3>
      <Muted>Every post it went out in, newest first. Open one to see it whole, with its comments.</Muted>
      <PostFeed items={gemPosts} commentsFor={commentsFor} compact scope="gem" />

      <H3>Notes</H3>
      <Muted>Notes about it: its issues, and the plan to host it as a real app.</Muted>
      <NoteRows notes={pages([...PHOSPHENE_NOTES, ...GEMS_NOTES_ON_PHOSPHENE])} />

      <H3>What people said</H3>
      <Muted>Every comment on its posts, each leading back to the post it was left on.</Muted>
      <CommentList
        comments={gathered("gem", [
          { key: "2026-12-16-gems", label: "On the Dec 16 post" },
          { key: "2026-12-18-gems", label: "On the Dec 18 post" },
        ])}
      />

      {/* what's reached through its projects and tags */}
      <H3>See more</H3>
      <H4>From Phosphene</H4>
      <PostFeed items={only([prints, started])} commentsFor={commentsFor} compact scope="gem" />
      <H4>From Gems</H4>
      <NoteCards pages={pages(OTHER_GEMS).map(card)} columns={4} />
      <NoteRows notes={pages(GEMS_NOTES)} />
    </div>
  ) : (
    <Paragraph>The Phosphene gem isn't in goatboat's feed right now.</Paragraph>
  );

  const projectPage = project ? (
    <div className={styles.mock}>
      {/* the project */}
      {hero && (
        <Image
          src={hero.url}
          alt=""
          width={hero.width ?? 1280}
          height={hero.height ?? 720}
          sizes="(min-width: 56rem) 42rem, 100vw"
          className={styles.hero}
        />
      )}
      <H2>{project.title}</H2>
      {project.projectCard?.tagline && <Lead>{project.projectCard.tagline}</Lead>}
      {project.projectCard?.stage && (
        <StageTag stage={project.projectCard.stage as Parameters<typeof StageTag>[0]["stage"]} />
      )}
      <OwnWords>
        I wanted to see chaotic formulas drawn as light, at print size, in a browser. This is where that lives now, and
        where I'll post what comes out of it.
      </OwnWords>

      {/* what's attached to it directly */}
      <H3>Works</H3>
      <Muted>What the project has made, as the library holds it.</Muted>
      <NoteCards pages={only([gem]).map(card)} columns={3} />

      <H3>Posts</H3>
      <Muted>Everything posted in the project, newest first: its start, its gems, and what came after.</Muted>
      <PostFeed items={projectPosts} commentsFor={commentsFor} scope="project" />

      <H3>Notes</H3>
      <Muted>The project's notes, apart from its posts, so they never bury them.</Muted>
      <NoteRows notes={pages(PHOSPHENE_NOTES)} />

      <H3>What people said</H3>
      <Muted>Every comment on the project's posts, each leading back to its post.</Muted>
      <CommentList
        comments={gathered("project", [
          { key: "2026-12-16-gems", label: "On the Dec 16 post of the gem" },
          { key: "2026-12-18-gems", label: "On the Dec 18 post of the gem" },
          { key: "project-phosphene", label: "On the Dec 19 post starting the project" },
          { key: "2026-12-20-media", label: "On the Dec 20 post of prints" },
        ])}
      />

      {/* what's reached through its works */}
      <H3>See more</H3>
      <Muted>
        Projects it shares works with: Gems, which holds the Phosphene gem, and Templates, whose badges are drawn with
        it.
      </Muted>
      <NoteCards pages={only([projectOf("gems"), projectOf("templates")]).map(card)} columns={3} />
    </div>
  ) : (
    <Paragraph>The Phosphene project isn't in goatboat's feed right now.</Paragraph>
  );

  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        A work's page and a project's page in one anatomy. First, what's attached directly and whole: the projects it's
        part of, my words, its posts, its notes and what people said on its posts. Then, lighter, what's reached through
        its projects or tags. Posts and notes stay apart, so a pile of notes never buries the posts. Mocked: the posts,
        my words, the comments, and the gem being part of two projects; the gem, the projects, the notes and the
        pictures are real.
      </Paragraph>
      <PageTabs
        tabs={[
          { id: "gem", label: "A work: the Phosphene gem", children: gemPage },
          { id: "project", label: "A project: Phosphene", children: projectPage },
        ]}
      />
    </PageLayout>
  );
}
