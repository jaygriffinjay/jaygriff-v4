// goatboat: cdd34498-6755-4785-8b40-d4d8416c8f84
import { H2, H3, Muted, Paragraph } from "@/components/typography";
import { Callout } from "@/components/site/callout";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { formatDate } from "@/lib/dates";
import { listContent, listNotes, listProjects, type FeedItem } from "@/lib/goatboat";
import { glassColors } from "@/lib/image-colors";
import { visibleProjects } from "@/lib/page-meta";
import {
  AboutList,
  AboutTiles,
  GameCarousel,
  GameGrid,
  GameSpotlight,
  Gems,
  LatestNotes,
  NoteProjects,
  ProjectCards,
  ProjectRows,
} from "./contents";
import type { Card, MenuData } from "./data";
import { Menu, OneSection, Simulator, SimulatorProvider, Switches, ThreeSections } from "./menu";

const GAMES_TAG = "browser-games";

const toCard = ({ path, title, description, publishedAt, cover }: FeedItem): Card => ({
  path,
  title,
  description,
  date: publishedAt ? formatDate(publishedAt) : null,
  picture: cover?.url ?? null,
});

/** The colours of a picture, as the cards on /games have */
async function cardColors(picture: string | undefined): Promise<Card["colors"]> {
  const colors = picture ? await glassColors(picture) : null;
  return colors && { top: colors.top, bottom: colors.bottom, accent: colors.accent };
}

/** A carousel's card: with the colours of its picture */
async function toColoredCard(item: FeedItem): Promise<Card> {
  return { ...toCard(item), colors: await cardColors(item.cover?.url) };
}

/** What the menu shows, all of it real: the newest of everything. A part goatboat can't give is left empty */
async function menuData(): Promise<MenuData> {
  const [artifacts, posts, projects, notes] = await Promise.all([
    listContent({ type: "artifact" }).catch(() => []),
    listContent({ type: "post", limit: 3 }).catch(() => []),
    listProjects().catch(() => []),
    listNotes().catch(() => []),
  ]);
  const isGame = (item: FeedItem) => Boolean(item.tags?.includes(GAMES_TAG));
  const pictured = artifacts.filter((item) => item.cover);

  // Every project with notes, the ones with the most first
  const counts = new Map<string, { title: string; path: string; count: number }>();
  for (const { project } of notes) {
    if (!project || project.slug === "unfiled") continue;
    const entry = counts.get(project.slug) ?? { title: project.title, path: `/notes/${project.slug}`, count: 0 };
    counts.set(project.slug, { ...entry, count: entry.count + 1 });
  }

  return {
    games: await Promise.all(pictured.filter(isGame).slice(0, 8).map(toColoredCard)),
    gems: await Promise.all(
      pictured
        .filter((item) => !isGame(item))
        .slice(0, 8)
        .map(toColoredCard),
    ),
    posts: posts.map(toCard),
    projects: await Promise.all(
      visibleProjects(projects)
        .filter((project) => !project.parentId && project.stage === "active")
        .slice(0, 4)
        .map(async ({ slug, title, tagline, stage, thumbnail }) => ({
          path: `/projects/${slug}`,
          title,
          tagline,
          stage: stage ?? null,
          picture: thumbnail?.url ?? null,
          colors: await cardColors(thumbnail?.url),
        })),
    ),
    noteProjects: [...counts.values()].sort((a, b) => b.count - a.count).slice(0, 6),
    notes: notes.slice(0, 4).map(({ path, title, description, publishedAt }) => ({
      path,
      title,
      description,
      date: publishedAt ? formatDate(publishedAt) : null,
      picture: null,
    })),
  };
}

/** A test page: the phone menu's sections as details menus, each with something of its own in it, and no footer. */
export default async function MenuSectionsPage() {
  const data = await menuData();
  return (
    <PageLayout hideRelated>
      <PageHeader
        title="Menu sections"
        intro="The phone menu with no footer: each section opens, and has something of its own inside."
      />
      <Callout kind="note" title="TL;DR">
        <Paragraph>
          The phone menu, redesigned: each section opens to something of its own, like games to play right there. The
          winners, now the site's real menu: projects as strips in their picture's colors, games and gems as cards you
          swipe, notes as folders, and a plain link at the end of each section.
        </Paragraph>
      </Callout>
      <Paragraph>
        The footer's links each moved into the section they belong to, and Contact became a section of its own. Everything
        here is real, so the links go to the real pages. On a wide screen the menu has room for the sections on one side
        and what's in the open one on the other.
      </Paragraph>

      <SimulatorProvider>
        <H2>The whole menu</H2>
        <Switches />
        <Simulator>
          <Menu data={data} />
        </Simulator>

        <H2>Fewer lines, five ways</H2>
        <Paragraph>
          With everything open, each section has a line under its name and another through its button, and Notes has
          dotted boxes between the two. Each of these takes something out. Three sections in a row, since that's when it
          shows.
        </Paragraph>
        <H3>No line</H3>
        <Muted>The same button, alone. The only lines left are the ones under the section names.</Muted>
        <ThreeSections data={data} button="No line" />
        <H3>Small</H3>
        <Muted>No line, and a smaller button.</Muted>
        <ThreeSections data={data} button="Small" />
        <H3>Small gray</H3>
        <Muted>No line, and no dots either, so it can't be mistaken for one of the boxes.</Muted>
        <ThreeSections data={data} button="Small gray" />
        <H3>Link (chosen)</H3>
        <Muted>Only words, at the right under the section's own chevron.</Muted>
        <ThreeSections data={data} button="Link" />
        <H3>One line</H3>
        <Muted>The button keeps its line, and an open section's name loses the one under it.</Muted>
        <ThreeSections data={data} button="One line" />
        <H3>Both lines</H3>
        <Muted>What the menu had before, to compare.</Muted>
        <ThreeSections data={data} button="Dotted" />

        <H2>Projects, five ways</H2>
        <H3>Strips (chosen)</H3>
        <Muted>A game card on its side: the picture fades into its own colors, with the name in dots.</Muted>
        <OneSection label="Projects">
          <ProjectCards data={data} look="Strips" />
        </OneSection>
        <H3>Swipe</H3>
        <Muted>The same cards as Gems, side by side. Bigger pictures, but you only see one and a bit at a time.</Muted>
        <OneSection label="Projects">
          <ProjectCards data={data} look="Swipe" />
        </OneSection>
        <H3>Grid</H3>
        <Muted>All four at once as cards, two by two.</Muted>
        <OneSection label="Projects">
          <ProjectCards data={data} look="Grid" />
        </OneSection>
        <H3>Boxes</H3>
        <Muted>The dotted boxes of Notes and About, with the picture where their icon goes.</Muted>
        <OneSection label="Projects">
          <ProjectCards data={data} look="Boxes" />
        </OneSection>
        <H3>Plain</H3>
        <Muted>What the menu had first: a picture beside the name and tagline.</Muted>
        <OneSection label="Projects">
          <ProjectCards data={data} look="Plain" />
        </OneSection>

        <H2>The buttons, the first time</H2>
        <Paragraph>
          Each under cards, under two buttons side by side, and under dotted boxes, where a dotted button has the most to
          compete with.
        </Paragraph>
        <H3>Dotted</H3>
        <Muted>An outline in place of the gray, still sitting on the line.</Muted>
        <OneSection label="Games" button="Dotted">
          <GameCarousel data={data} look="fade" />
        </OneSection>
        <OneSection label="Notes" button="Dotted">
          <NoteProjects data={data} />
        </OneSection>
        <OneSection label="About" button="Dotted">
          <AboutList />
        </OneSection>
        <H3>Dotted, full width</H3>
        <Muted>No line: the outline runs all the way across.</Muted>
        <OneSection label="Games" button="Full width">
          <GameCarousel data={data} look="fade" />
        </OneSection>
        <OneSection label="Notes" button="Full width">
          <NoteProjects data={data} />
        </OneSection>
        <OneSection label="About" button="Full width">
          <AboutList />
        </OneSection>
        <H3>Gray</H3>
        <Muted>What the menu had first.</Muted>
        <OneSection label="Games">
          <GameCarousel data={data} look="fade" />
        </OneSection>
        <OneSection label="Notes">
          <NoteProjects data={data} />
        </OneSection>
        <OneSection label="About">
          <AboutList />
        </OneSection>

        <H2>The bottoms of the cards, four ways</H2>
        <Paragraph>
          All of them take their colors from the card's own picture, as the cards on the Games page do. Games show a square
          from the middle of the picture, so the board is big enough to see; gems show all of it, and what it is.
        </Paragraph>
        <H3>Dots</H3>
        <Muted>The name in the dotted letters of the section names.</Muted>
        <OneSection label="Games">
          <GameCarousel data={data} look="dots" />
        </OneSection>
        <OneSection label="Gems">
          <Gems data={data} look="dots" />
        </OneSection>
        <H3>Mono</H3>
        <Muted>The name in the mono of the links, under a dotted line.</Muted>
        <OneSection label="Games">
          <GameCarousel data={data} look="mono" />
        </OneSection>
        <OneSection label="Gems">
          <Gems data={data} look="mono" />
        </OneSection>
        <H3>Fade (chosen for games)</H3>
        <Muted>The picture melts into the color, so there's no edge between it and the name.</Muted>
        <OneSection label="Games">
          <GameCarousel data={data} look="fade" />
        </OneSection>
        <OneSection label="Gems">
          <Gems data={data} look="fade" />
        </OneSection>
        <H3>Fade with dots (chosen for gems)</H3>
        <Muted>The fade, with the name in dots.</Muted>
        <OneSection label="Gems">
          <Gems data={data} look="fade dots" />
        </OneSection>

        <H2>Not picked</H2>
        <H3>Games in a grid</H3>
        <Muted>Four at once and nothing to swipe, but smaller pictures.</Muted>
        <OneSection label="Games">
          <GameGrid data={data} />
        </OneSection>
        <H3>One big game</H3>
        <Muted>A different game each time you press Another.</Muted>
        <OneSection label="Games">
          <GameSpotlight data={data} />
        </OneSection>

        <H3>Projects by name</H3>
        <Muted>Shorter. The dot is the project's stage.</Muted>
        <OneSection label="Projects">
          <ProjectRows data={data} />
        </OneSection>

        <H3>The latest notes</H3>
        <Muted>What's new, whatever project it's in.</Muted>
        <OneSection label="Notes">
          <LatestNotes data={data} />
        </OneSection>

        <H3>About, in two tiles</H3>
        <Muted>Me and this site, with the smaller links under the one they belong to.</Muted>
        <OneSection label="About">
          <AboutTiles />
        </OneSection>
      </SimulatorProvider>
    </PageLayout>
  );
}
