// goatboat: 74297bce-9b4a-4b59-b818-feebb447269b
import { Callout } from "@/components/site/callout";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { H2, Muted, Paragraph } from "@/components/typography";
import { listNotes, type NoteListItem } from "@/lib/goatboat";
import { Cards, type Card } from "./cards";
import { EFFECTS } from "./effects";
import { Finish } from "./finish";
import {
  colorsOf,
  EACH_PROJECT,
  hueOf,
  KIND_HUES,
  PROJECT_HUES,
  RELATED,
  SOLID,
  THIN,
  type Pattern,
} from "./patterns";
import { Swatches } from "./swatches";

/** Notes as cards, coloured by a pattern. Phosphene's own code drew each one's picture, from the note's address */
async function cardsOf(notes: NoteListItem[], paths: string[], pattern: Pattern = "project"): Promise<Card[]> {
  const found = paths.flatMap((path) => notes.filter((note) => note.path === path));
  return Promise.all(
    found.map(async ({ path, title, description, publishedAt, section, project }) => ({
      path,
      title,
      description,
      publishedAt,
      picture: (await import(`./pictures/${path.split("/").at(-1)}.webp`)).default.src,
      colors: colorsOf(hueOf({ path, section: section?.slug ?? null, project: project?.slug ?? null }, pattern)),
    })),
  );
}

/** One note's card in every effect, each saying which it is */
const inEveryEffect = ([card]: Card[]): Card[] =>
  card
    ? EFFECTS.map(({ id, name, about }) => ({ ...card, title: name, description: about, publishedAt: null, effect: id }))
    : [];

/** A test page: the related cards coloured by project, each note with a Phosphene shape of its own, in several effects. */
export default async function RelatedCardsPage() {
  const notes = await listNotes();
  const [each, related, solid, thin, kind, own] = await Promise.all([
    Promise.all(EACH_PROJECT.map((row) => cardsOf(notes, row))),
    Promise.all(RELATED.map((row) => cardsOf(notes, row))),
    cardsOf(notes, [SOLID]),
    cardsOf(notes, [THIN]),
    cardsOf(notes, RELATED[0], "kind"),
    cardsOf(notes, RELATED[0], "own"),
  ]);

  return (
    // the site's frame, for the room to have four across
    <PageLayout siteFrame hideRelated hideToc>
      <PageHeader title="Related cards" intro="The color says which project a note is in. The shape is the note's own." />
      <Callout kind="note" title="TL;DR">
        <Paragraph>
          Colors and pictures for the related cards at the end of a page. The winner: a color for each project, and a
          shape for each note in Dot dither, lit, at 2px.
        </Paragraph>
      </Callout>
      <Paragraph>
        Phosphene draws each note a shape from its address, with no color in it. The page colors it to match the
        project, then runs it through an effect. The switch changes every picture except the ones in the side by side.
      </Paragraph>

      <Finish>
        <H2>A color for each project</H2>
        <Swatches of={PROJECT_HUES} />
        <Cards cards={each[0]} />
        <Cards cards={each[1]} />

        <H2>As related notes</H2>
        <Muted>Two rows as they showed up on real pages: one mixed, and one all from the same project.</Muted>
        <Cards cards={related[0]} />
        <Cards cards={related[1]} />

        <H2>The effects side by side</H2>
        <Muted>The same two notes in every effect, one a solid shape and one thin lines. The size switch works here.</Muted>
        <Cards cards={inEveryEffect(solid)} />
        <Cards cards={inEveryEffect(thin)} />

        <H2>The other color patterns</H2>
        <Muted>By kind, from the section a note is filed in:</Muted>
        <Swatches of={KIND_HUES} />
        <Cards cards={kind} />
        <Muted>And any color at all, from the note's address, meaning nothing:</Muted>
        <Cards cards={own} />
      </Finish>
    </PageLayout>
  );
}
