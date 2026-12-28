// goatboat: 08432d53-c593-460c-a6a6-b44f2f687429
import Image from "next/image";
import NextLink from "next/link";
import { CalendarDaysIcon, TagsIcon, UserRoundIcon } from "lucide-react";
import { Bold, H2, H3, Muted, Paragraph, Text } from "@/components/typography";
import { HeaderBody, PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { Speech } from "@/components/site/speech";
import { TrailingEllipsis } from "@/components/site/trailing-ellipsis";
import { PageByline } from "@/components/site/page-byline";
import { getContentByPath } from "@/lib/goatboat";
import { PORTRAIT } from "@/lib/site-images";
import { BoxTabs, TitleFold, Toggles } from "./folds";
import styles from "./page.module.css";

/** The note every option shows: a real one, with a soundbite and own words made up for this test (the page says so) */
const sample = {
  path: "/notes/dotted-hover-corners",
  title: "Dotted hover corners",
  description: "The dotted box that links get on hover, at six corner radii.",
  soundbite:
    "The same rounded corner looks right on a big button and wrong on a small link. So the dotted boxes here have two: 4px round small links, 8px round big ones.",
  tldr: "Links on this site get a dotted box when you hover over them, and this is a test of how round its corners should be. Small links, like the footer's, got 4px, and big ones, like previous and next, kept 8px.",
  ownWords:
    "I kept going back and forth on these corners, so I put them all on one page to look at side by side. Turns out the same number can look great on a big button and kinda goofy on a tiny link. So now there are two, and I can finally stop thinking about it.",
  opening:
    "Each row is one radius on the two places that have the box: a footer link, which is small, and a previous or next link, which is big. The boxes stay on here so they can be compared. The links beside them, without a box, show the same one on hover.",
};

const fields = [
  {
    name: "Description",
    job: "What is this? One plain line.",
    where: "Under the title, in lists, and in search results and link previews",
  },
  {
    name: "Intro",
    job: "Why would I click? The soundbite, picked by hand.",
    where: "The feed only",
  },
  {
    name: "TL;DR",
    job: "What's the answer? For someone who won't read it all.",
    where: "Nowhere: your own words do this job",
  },
  {
    name: "In my own words",
    job: "Do I care? The short of it, from you, in the first person.",
    where: "Behind a note's title, and maybe the feed",
  },
];

const tldr = { label: "TL;DR", content: <Paragraph>{sample.tldr}</Paragraph> };
const ownWords = { label: "In my own words", content: <Paragraph>{sample.ownWords}</Paragraph> };

/** Both parts, each under its label */
const both = [tldr, ownWords].map(({ label, content }) => (
  <div key={label} className={styles.part}>
    <Text className={styles.label}>{label}</Text>
    {content}
  </div>
));

/** One option: its name, a line about it, and the thing itself in a frame */
function Option({ name, note, children }: { name: string; note: string; children: React.ReactNode }) {
  return (
    <div className={styles.option}>
      <H3>{name}</H3>
      <Muted>{note}</Muted>
      <div className={styles.frame}>{children}</div>
    </div>
  );
}

/** The sample as an entry in the feed */
function FeedEntry({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.entry}>
      <Text className={styles.entryTitle}>{sample.title}</Text>
      {children}
    </div>
  );
}

/** The soundbite, whole: it was chosen to end where it ends, so the link comes after it rather than fading its last word */
function Soundbite() {
  return (
    <Paragraph>
      {sample.soundbite}{" "}
      <NextLink href={sample.path} className={styles.more}>
        Read more
      </NextLink>
    </Paragraph>
  );
}

const description = <Text className={styles.noteDescription}>{sample.description}</Text>;

/** The note lending the sample its author, date and tags, so the byline and its panels are the real thing */
const BYLINE_FROM = "/notes/hover-borders";

/** The byline every note has: author, date and Related, each opening its own details. Nothing if goatboat fails */
async function Byline() {
  const page = await getContentByPath(BYLINE_FROM).catch(() => null);
  if (!page || "redirectTo" in page) return null;
  return (
    <div className={styles.byline}>
      <PageByline item={{ ...page.item, title: sample.title }} />
    </div>
  );
}

/** The top of the sample's page: title, description, whatever the option adds, byline and rule, or a `heading` in place
 * of all that, then the first words */
function NoteTop({ heading, children }: { heading?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className={styles.note}>
      {heading ?? (
        <>
          <Text className={styles.noteTitle}>{sample.title}</Text>
          {description}
          {children}
          <Byline />
          <div className={styles.rule} />
        </>
      )}
      <Paragraph>{sample.opening}</Paragraph>
    </div>
  );
}

/** The top of the sample's page with the TL;DR and Jay's words behind the title, open unless `closed` so the layouts can
 * be compared */
function FoldedTop({ closed, children }: { closed?: boolean; children: React.ReactNode }) {
  return (
    <NoteTop
      heading={
        <TitleFold
          title={sample.title}
          open={!closed}
          below={
            <>
              {description}
              <Byline />
            </>
          }
          className={styles.noteTitle}
        >
          {children}
        </TitleFold>
      }
    />
  );
}

/** The author, date and Related as they were before the dots: gray, in the structural font, with line icons. Only a
 * picture of them, so nothing opens */
function OldByline() {
  return (
    <div className={styles.oldByline}>
      <span>
        <UserRoundIcon aria-hidden="true" /> Jay Griffin
      </span>
      <span>
        <CalendarDaysIcon aria-hidden="true" /> Nov 2, 2026
      </span>
      <span>
        <TagsIcon aria-hidden="true" /> Related · 95
      </span>
    </div>
  );
}

/** What's gray in a header, the rest being blue: see page.module.css .look */
type Look = "all-blue" | "gray-meta" | "blue-icons" | "gray-description" | "gray-both";

/** The sample's header, closed, in one of the looks, or with the old byline */
function HeaderLook({ look, old }: { look: Look; old?: boolean }) {
  return (
    <div className={styles.look} data-look={look}>
      <NoteTop
        heading={
          <TitleFold
            title={sample.title}
            below={
              <>
                {description}
                {old ? <OldByline /> : <Byline />}
              </>
            }
            className={styles.noteTitle}
          >
            <TalkingFirst />
          </TitleFold>
        }
      />
    </div>
  );
}

/** One of the summaries under its name */
function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className={styles.section}>
      <Text className={styles.label}>{label}</Text>
      <Paragraph>{children}</Paragraph>
    </div>
  );
}

/** Jay's face in blue, bare, as beside the comments in the post feed. Its file is asked for at the size it's drawn, as
 * shrinking a bigger one in the browser smears the dots */
function Face({ big }: { big?: boolean }) {
  const size = big ? 80 : 56;
  return (
    <Image
      src={PORTRAIT}
      alt="Jay"
      width={size}
      height={size}
      className={styles.face}
      data-big={big || undefined}
    />
  );
}

/** Jay's words in the speech bubble */
const speech = <Speech>{sample.ownWords}</Speech>;

/** The chosen design, drawn by the header notes really use, with the sample's words */
async function ChosenHeader() {
  const page = await getContentByPath(BYLINE_FROM).catch(() => null);
  const byline = page && !("redirectTo" in page) ? { ...page.item, title: sample.title } : null;
  return (
    <div className={styles.note}>
      <HeaderBody
        title={sample.title}
        intro={sample.description}
        byline={byline}
        dots="page"
        ownWords={sample.ownWords}
      />
      <Paragraph>{sample.opening}</Paragraph>
    </div>
  );
}

/** Jay talking, then the short version (option 7) */
function TalkingFirst() {
  return (
    <div className={styles.stack}>
      {speech}
      <Section label="TL;DR">{sample.tldr}</Section>
    </div>
  );
}

/** A test page: a job for each of a page's four summary fields, and ways to show them on the feed and on a note. */
export default function SummaryFieldsPage() {
  return (
    <PageLayout>
      <PageHeader intro="Description, intro, TL;DR and in my own words: a job for each, and ways to show them." />
      <Paragraph>
        Description and intro are used interchangeably today, and a TL;DR is only a callout typed into the page. Here
        each field answers a different question, and the options below show the same note with all four filled in. The
        soundbite and the first person words are made up, only to see how they look.
      </Paragraph>

      <H2>Chosen</H2>
      <Option
        name="The speech bubble is the TL;DR"
        note="The bubble opened from the title at first; now it always shows. The author row is gray with blue icons, and there's no separate TL;DR: the words in the bubble say what the note is and whether it's worth reading."
      >
        <ChosenHeader />
      </Option>

      <H2>One job each</H2>
      <div className={styles.fields}>
        {fields.map(({ name, job, where }) => (
          <div key={name} className={styles.field}>
            <Text className={styles.label}>{name}</Text>
            <Paragraph>{job}</Paragraph>
            <Muted>
              <Bold>Shows:</Bold> {where}
            </Muted>
          </div>
        ))}
      </div>

      <H2>How much blue</H2>
      <Option name="All blue" note="Title, description and the author row all in the same blue, so none of them stands out.">
        <HeaderLook look="all-blue" />
      </Option>
      <Option name="Gray author row" note="Dot icons and mono stay, in the gray of small text. Blue on hover.">
        <HeaderLook look="gray-meta" />
      </Option>
      <Option name="Gray author row, blue icons" note="A little blue left in the row, to say it can be clicked.">
        <HeaderLook look="blue-icons" />
      </Option>
      <Option name="The old author row" note="As it was: gray, line icons and the plain font.">
        <HeaderLook look="all-blue" old />
      </Option>
      <Option name="Gray description" note="The other way round: the description reads as text, and what's clickable is blue.">
        <HeaderLook look="gray-description" />
      </Option>
      <Option name="Only the title blue" note="Description and author row both gray.">
        <HeaderLook look="gray-both" />
      </Option>

      <H2>Behind the title</H2>
      <Paragraph>
        Closed, a note shows its title, description, author, date and related notes, as in the first one here. Opening it
        turns the dotted line into a box round the TL;DR and the first person words. The others start open so the layouts
        can be compared; click a title to close it.
      </Paragraph>
      <Option name="Closed" note="What every note looks like when you arrive.">
        <FoldedTop closed>
          <TalkingFirst />
        </FoldedTop>
      </Option>
      <Option name="6. TL;DR, then you" note="The short version first, then the speech bubble.">
        <FoldedTop>
          <div className={styles.stack}>
            <Section label="TL;DR">{sample.tldr}</Section>
            {speech}
          </div>
        </FoldedTop>
      </Option>
      <Option name="7. You, then TL;DR" note="The speech bubble first, then the short version.">
        <FoldedTop>
          <TalkingFirst />
        </FoldedTop>
      </Option>
      <Option name="8. Names down the side" note="Like a spec sheet: names on the left, words on the right, dotted lines between.">
        <FoldedTop>
          <div className={styles.sheet}>
            <Section label="TL;DR">{sample.tldr}</Section>
            <div className={styles.section}>
              <Text className={styles.label}>In my own words</Text>
              <div className={styles.signed}>
                <Face />
                <Paragraph>{sample.ownWords}</Paragraph>
              </div>
            </div>
          </div>
        </FoldedTop>
      </Option>
      <Option name="9. Two columns" note="TL;DR on the left, and you on the right with a bigger face, a dotted line between.">
        <FoldedTop>
          <div className={styles.columns}>
            <Section label="TL;DR">{sample.tldr}</Section>
            <div className={styles.card}>
              <div className={styles.cardHead}>
                <Face big />
                <Text className={styles.label}>In my own words</Text>
              </div>
              <Paragraph>{sample.ownWords}</Paragraph>
            </div>
          </div>
        </FoldedTop>
      </Option>

      <H2>On the feed</H2>
      <Option name="A. The automatic cut" note="How written posts work now: the first 80 words or so, whatever they are.">
        <FeedEntry>
          <TrailingEllipsis href={sample.path} more={1} unit="sections">
            <Paragraph>{sample.opening}</Paragraph>
          </TrailingEllipsis>
        </FeedEntry>
      </Option>
      <Option name="B. The intro as a soundbite" note="Exactly the words you chose, never cut off. With no intro, it falls back to A.">
        <FeedEntry>
          <Soundbite />
        </FeedEntry>
      </Option>
      <Option name="C. Your own words, then the soundbite" note="Your voice first, in the speech bubble.">
        <FeedEntry>
          {speech}
          <Soundbite />
        </FeedEntry>
      </Option>
      <Option name="D. The soundbite, with the rest folded" note="B, with the TL;DR and your own words a click away in the feed.">
        <FeedEntry>
          <Soundbite />
          <Toggles parts={[tldr, ownWords]} />
        </FeedEntry>
      </Option>

      <H2>Other ways on the note</H2>
      <Option name="1. A toggle for each" note="Both names show, and each opens in place. One that's empty isn't there.">
        <NoteTop>
          <Toggles parts={[tldr, ownWords]} />
        </NoteTop>
      </Option>
      <Option name="2. One toggle for both" note="The quietest, but nothing says there's a TL;DR inside.">
        <NoteTop>
          <Toggles parts={[{ label: "About this note", content: both }]} />
        </NoteTop>
      </Option>
      <Option name="3. Your own words open, TL;DR folded" note="Every note starts with you, and the summary is a click away.">
        <NoteTop>
          {speech}
          <Toggles parts={[tldr]} />
        </NoteTop>
      </Option>
      <Option name="4. A box with two tabs" note="The TL;DR shows without a click, at the cost of the most room.">
        <NoteTop>
          <BoxTabs parts={[tldr, ownWords]} />
        </NoteTop>
      </Option>
    </PageLayout>
  );
}
