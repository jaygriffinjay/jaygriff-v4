// goatboat: 91b212d8-4f1d-40a6-b9f5-13383ca7cc83
import Image from "next/image";
import NextLink from "next/link";
import { CardPile, type PileCard } from "@/components/site/card-pile";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { H2, Paragraph } from "@/components/typography";
import { getHomeFeed, leadPicture, type ContentItem } from "@/lib/goatboat";
import { PAINTING, PORTRAIT } from "@/lib/site-images";
import { cn } from "@/lib/utils";
import styles from "./page.module.css";

/** What an entry is, by what it's for. */
type Kind = "writing" | "project" | "gem" | "record" | "lab" | "sample";

// What each kind is called on its chip, one and several
const KIND_NAME: Record<Kind, [string, string]> = {
  writing: ["Writing", "Writing"],
  project: ["Project", "Projects"],
  gem: ["Game", "Games"],
  record: ["Note", "Notes"],
  lab: ["Design test", "Design tests"],
  sample: ["Sample", "Samples"],
};

// Sections that hold design tests and Jay's own writing, in any project
const LAB_SECTIONS = new Set(["ui-testing", "tests", "components"]);
const WRITING_SECTIONS = new Set(["thoughts-on-ai", "personal"]);

const kindOf = (item: ContentItem): Kind | null => {
  if (item.projectCard) return "project";
  if (item.type === "artifact") return "gem";
  const section = item.section?.slug;
  if (section === "issues") return null;
  if (section === "samples") return "sample";
  if (item.type === "post" || item.authorship === "human" || (section && WRITING_SECTIONS.has(section)))
    return "writing";
  if (section && LAB_SECTIONS.has(section)) return "lab";
  return "record";
};

// How many of each make the day
const WANT: Record<Kind, number> = { writing: 1, project: 1, gem: 6, record: 3, lab: 5, sample: 1 };

// Mocked "in my own words", until the real ones are written: for the project, the day's games, and the two piles
const OWN_WORDS = {
  project:
    "I kept holding a screenshot up to a design to check whether things lined up. This puts rulers and guides on any page, so I can measure instead of squint.",
  gem: "Part of building a game SDK: each of these is a small game made on it, and a round of working out how to prompt a model for games that actually feel good to play.",
  lab: "Before I settle on a look, I put the options side by side and pick one. These are today's comparisons.",
  sample:
    "Stand-in posts Claude wrote so I can see how the site lays out real writing and code. Not my writing, but the topics are what I was working on.",
};

// Two made-up samples, so the day's sample pile is a pile
const STAND_IN_SAMPLES: PileCard[] = [
  {
    path: "#rust-lifetimes",
    title: "Rust lifetimes for people who'd rather not",
    description: "A gentle walk through borrowing, with one diagram per idea.",
    standIn: true,
  },
  {
    path: "#css-grid-week",
    title: "A week of CSS grid, one layout a day",
    description: "Seven small layouts, each with the grid lines drawn in.",
    standIn: true,
  },
];

type Day = Record<Kind, ContentItem[]>;

/** The newest real entries of each kind from the feed. */
async function busyDay(): Promise<Day> {
  const { items } = await getHomeFeed(400, "latest", "all").catch(() => ({ items: [] as ContentItem[] }));
  const day: Day = { writing: [], project: [], gem: [], record: [], lab: [], sample: [] };
  for (const item of items) {
    const kind = kindOf(item);
    if (kind && day[kind].length < WANT[kind]) day[kind].push(item);
  }
  return day;
}

const toCard = (item: ContentItem): PileCard => ({ path: item.path, title: item.title, description: item.description });

/** The kind's coloured chip: its name, and a count for a group. No time: the day is enough, and times would map out
 * Jay's day. */
function Chip({ kind, count }: { kind: Kind; count?: number }) {
  const [one, several] = KIND_NAME[kind];
  return (
    <div className={styles.chipRow}>
      <span className={styles.chip} data-kind={kind}>
        {count && count > 1 ? `${several} · ${count}` : one}
      </span>
    </div>
  );
}

/** Jay's own words on something, marked as his by his face beside them, with no label. */
function OwnWords({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn(styles.ownWords, className)}>
      <Image src={PORTRAIT} alt="Jay" width={48} height={48} className={styles.avatar} />
      <p className={styles.ownText}>{children}</p>
    </div>
  );
}

// A stand-in picture for writing, which would always have one (a hero or a picture from the piece)
const WRITING_PICTURE = PAINTING;

/** An entry's picture, at the size it's given by its class: its own, or the one given. */
function Picture({
  item,
  src,
  className,
  sizes,
}: {
  item: ContentItem;
  src?: string;
  className?: string;
  sizes: string;
}) {
  const url = src ?? leadPicture(item.assets)?.url;
  if (!url) return null;
  return (
    <NextLink href={item.path} className={cn(styles.picture, className)} tabIndex={-1} aria-hidden>
      <Image
        src={url}
        alt=""
        width={1280}
        height={720}
        sizes={sizes}
        unoptimized={url.startsWith("/") || url.endsWith(".svg")}
        className={styles.image}
      />
    </NextLink>
  );
}

/** A title as a link. */
function Title({ item, className }: { item: ContentItem; className?: string }) {
  return (
    <NextLink href={item.path} className={cn(styles.title, className)}>
      {item.title}
    </NextLink>
  );
}

// ---------- A: Labelled stream ----------

/** A: every entry under its coloured chip, own words where there are some, pictures kept small beside the words. */
function Stream({ day }: { day: Day }) {
  const [writing] = day.writing;
  const [project] = day.project;
  return (
    <div className={styles.stream}>
      {writing && (
        <article className={styles.item}>
          <Chip kind="writing" />
          <div className={styles.side}>
            <div className={styles.sideText}>
              <Title item={writing} className={styles.bigTitle} />
              <p className={styles.excerpt}>{writing.intro ?? writing.description}</p>
            </div>
            <Picture item={writing} src={WRITING_PICTURE} className={styles.sidePicture} sizes="16rem" />
          </div>
        </article>
      )}
      {project && (
        <article className={styles.item}>
          <Chip kind="project" />
          <div className={styles.side}>
            <div className={styles.sideText}>
              <Title item={project} className={styles.bigTitle} />
              <p className={styles.tagline}>{project.projectCard?.tagline ?? project.description}</p>
              <OwnWords>{OWN_WORDS.project}</OwnWords>
            </div>
            <Picture item={project} className={styles.sidePicture} sizes="16rem" />
          </div>
        </article>
      )}
      {day.gem.length > 0 && (
        <article className={styles.item}>
          <Chip kind="gem" count={day.gem.length} />
          <OwnWords>{OWN_WORDS.gem}</OwnWords>
          <div className={styles.thumbs}>
            {day.gem.map((gem) => (
              <div key={gem.id} className={styles.thumb}>
                <Picture item={gem} sizes="8rem" />
                <Title item={gem} className={styles.thumbTitle} />
              </div>
            ))}
          </div>
        </article>
      )}
      {day.record.length > 0 && (
        <article className={styles.item}>
          <Chip kind="record" count={day.record.length} />
          <ul className={styles.list}>
            {day.record.map((note) => (
              <li key={note.id}>
                <Title item={note} />
                <span className={styles.listDescription}>{note.description}</span>
              </li>
            ))}
          </ul>
        </article>
      )}
      <article className={styles.item}>
        <Chip kind="lab" count={day.lab.length} />
        <p className={styles.preface}>{OWN_WORDS.lab}</p>
        <CardPile cards={day.lab.map(toCard)} />
      </article>
      <article className={styles.item}>
        <Chip kind="sample" count={day.sample.length + STAND_IN_SAMPLES.length} />
        <p className={styles.preface}>{OWN_WORDS.sample}</p>
        <CardPile cards={[...day.sample.map(toCard), ...STAND_IN_SAMPLES]} />
      </article>
    </div>
  );
}

// ---------- B: Ledger ----------

/** One row of the ledger: the chip on the left, the thing on the right. */
function Row({ kind, count, children }: { kind: Kind; count?: number; children: React.ReactNode }) {
  return (
    <div className={styles.row}>
      <div className={styles.rowSide}>
        <Chip kind={kind} count={count} />
      </div>
      <div className={styles.rowMain}>{children}</div>
    </div>
  );
}

/** B: a log. The time and the chip in a column on the left, what happened on the right, every row compact. */
function Ledger({ day }: { day: Day }) {
  const [writing] = day.writing;
  const [project] = day.project;
  return (
    <div className={styles.ledger}>
      {writing && (
        <Row kind="writing">
          <div className={styles.side}>
            <div className={styles.sideText}>
              <Title item={writing} className={styles.bigTitle} />
              <p className={styles.excerpt}>{writing.intro ?? writing.description}</p>
            </div>
            <Picture item={writing} src={WRITING_PICTURE} className={styles.smallPicture} sizes="10rem" />
          </div>
        </Row>
      )}
      {project && (
        <Row kind="project">
          <div className={styles.side}>
            <div className={styles.sideText}>
              <Title item={project} className={styles.bigTitle} />
              <OwnWords className={styles.compactWords}>{OWN_WORDS.project}</OwnWords>
            </div>
            <Picture item={project} className={styles.smallPicture} sizes="10rem" />
          </div>
        </Row>
      )}
      {day.gem.length > 0 && (
        <Row kind="gem" count={day.gem.length}>
          <OwnWords className={styles.compactWords}>{OWN_WORDS.gem}</OwnWords>
          <div className={styles.miniThumbs}>
            {day.gem.map((gem) => (
              <Picture key={gem.id} item={gem} className={styles.miniThumb} sizes="6rem" />
            ))}
          </div>
        </Row>
      )}
      {day.record.length > 0 && (
        <Row kind="record" count={day.record.length}>
          <ul className={styles.inlineList}>
            {day.record.map((note) => (
              <li key={note.id}>
                <Title item={note} />
              </li>
            ))}
          </ul>
        </Row>
      )}
      <Row kind="lab" count={day.lab.length}>
        <p className={styles.preface}>{OWN_WORDS.lab}</p>
        <ul className={styles.inlineList}>
          {day.lab.map((lab) => (
            <li key={lab.id}>
              <Title item={lab} />
            </li>
          ))}
        </ul>
      </Row>
      <Row kind="sample" count={day.sample.length + STAND_IN_SAMPLES.length}>
        <p className={styles.preface}>{OWN_WORDS.sample}</p>
        <ul className={styles.inlineList}>
          {day.sample.map((sample) => (
            <li key={sample.id}>
              <Title item={sample} />
            </li>
          ))}
          {STAND_IN_SAMPLES.map((sample) => (
            <li key={sample.path} className={styles.standIn}>
              {sample.title}
            </li>
          ))}
        </ul>
      </Row>
    </div>
  );
}

// ---------- C: Words first ----------

/** C: my words lead, the thing they're about attached under them as a small card, as a post quoting a link does. */
function WordsFirst({ day }: { day: Day }) {
  const [writing] = day.writing;
  const [project] = day.project;
  return (
    <div className={styles.stream}>
      {writing && (
        <article className={styles.item}>
          <Chip kind="writing" />
          <Picture item={writing} src={WRITING_PICTURE} className={styles.hero} sizes="(min-width: 56rem) 42rem, 100vw" />
          <Title item={writing} className={styles.bigTitle} />
          <p className={styles.excerpt}>{writing.intro ?? writing.description}</p>
        </article>
      )}
      {project && (
        <article className={styles.item}>
          <OwnWords className={styles.leadWords}>{OWN_WORDS.project}</OwnWords>
          <div className={styles.attached}>
            <Picture item={project} className={styles.attachedPicture} sizes="12rem" />
            <div className={styles.attachedText}>
              <Chip kind="project" />
              <Title item={project} />
              <span className={styles.listDescription}>{project.projectCard?.tagline ?? project.description}</span>
            </div>
          </div>
        </article>
      )}
      {day.gem.length > 0 && (
        <article className={styles.item}>
          <OwnWords className={styles.leadWords}>{OWN_WORDS.gem}</OwnWords>
          <div className={styles.attached}>
            <div className={styles.attachedText}>
              <Chip kind="gem" count={day.gem.length} />
              <div className={styles.thumbs}>
                {day.gem.map((gem) => (
                  <div key={gem.id} className={styles.thumb}>
                    <Picture item={gem} sizes="8rem" />
                    <Title item={gem} className={styles.thumbTitle} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </article>
      )}
      {day.record.length > 0 && (
        <article className={styles.item}>
          <Chip kind="record" count={day.record.length} />
          <ul className={styles.list}>
            {day.record.map((note) => (
              <li key={note.id}>
                <Title item={note} />
                <span className={styles.listDescription}>{note.description}</span>
              </li>
            ))}
          </ul>
        </article>
      )}
      <article className={styles.item}>
        <OwnWords className={styles.leadWords}>{OWN_WORDS.lab}</OwnWords>
        <div className={styles.attached}>
          <div className={styles.attachedText}>
            <Chip kind="lab" count={day.lab.length} />
            <CardPile cards={day.lab.map(toCard)} />
          </div>
        </div>
      </article>
      <article className={styles.item}>
        <OwnWords className={styles.leadWords}>{OWN_WORDS.sample}</OwnWords>
        <div className={styles.attached}>
          <div className={styles.attachedText}>
            <Chip kind="sample" count={day.sample.length + STAND_IN_SAMPLES.length} />
            <CardPile cards={[...day.sample.map(toCard), ...STAND_IN_SAMPLES]} />
          </div>
        </div>
      </article>
    </div>
  );
}

export default async function FeedFormatsPage() {
  const day = await busyDay();
  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        The same busy day in three new formats, from real entries. Every entry carries a coloured chip saying what it
        is, and the project, the games and the two piles carry a few lines in my own words, marked as mine by my face
        beside them. No times: the day is enough. Those words are mocked up for now, writing's picture is a
        stand-in, and two of the samples are made-up titles.
      </Paragraph>

      <H2>A: Labelled stream</H2>
      <Paragraph>
        Each entry under its chip, as a feed of one kind of thing after another. Pictures are small, beside the words,
        so the words say what it is first.
      </Paragraph>
      <div className={styles.frame}>
        <Stream day={day} />
      </div>

      <H2>B: Ledger</H2>
      <Paragraph>
        A log of the day: the chips in a column down the left, a compact row for each thing on the right.
        The densest, and the chips line up so the kinds read at a glance.
      </Paragraph>
      <div className={styles.frame}>
        <Ledger day={day} />
      </div>

      <H2>C: Words first</H2>
      <Paragraph>
        My words lead, big, with my face, and the thing they're about is attached under them as a small card, the way a
        post quotes a link. Writing is already my words, so it stands as it is.
      </Paragraph>
      <div className={styles.frame}>
        <WordsFirst day={day} />
      </div>
    </PageLayout>
  );
}
