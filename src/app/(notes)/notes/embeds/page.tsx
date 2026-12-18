// goatboat: 02cf46f8-df88-42f1-91d8-dac9640e6bb7
import { Fragment } from "react";
import { MarkdownExample } from "@/components/markdown/MarkdownExample";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { H2, H3, InlineCode, Paragraph } from "@/components/typography";

const SITE = "https://jaygriff.com";

// Each way of writing a link alone on its line, and where it's written: which embed and which stay links
const cases: { group: string; title: string; check: string; md: string }[] = [
  {
    group: "Embeds",
    title: "A bare URL",
    check: "An artifact's URL alone in its paragraph: a card with its picture, playing fullscreen when pressed.",
    md: `${SITE}/gems/hush`,
  },
  {
    group: "Embeds",
    title: "In angle brackets",
    check: "The same, written as a CommonMark autolink.",
    md: `<${SITE}/gems/plasma-cosmos>`,
  },
  {
    group: "Embeds",
    title: "Between paragraphs",
    check: "Text, the card, text: spaced like any block.",
    md: `Here's the puzzle I made last week:

${SITE}/gems/blocks

Drag the pieces onto the board; full rows and columns clear.`,
  },
  {
    group: "Embeds",
    title: "In a figure",
    check: "A figure's title over the card and its caption under it.",
    md: `<figure title="A game">

${SITE}/gems/pour

<figcaption>Every level is checked to be solvable</figcaption>

</figure>`,
  },
  {
    group: "Embeds",
    title: "In a callout",
    check: "Directly in a callout, written in GitHub's alert syntax and as an aside.",
    md: `> [!TIP]
> Try this one:
>
> ${SITE}/gems/weave

<aside data-kind="note">

${SITE}/gems/gradient

</aside>`,
  },
  {
    group: "Links",
    title: "A markdown link to the URL",
    check: "[url](url) keeps it a plain link, alone on its line.",
    md: `[${SITE}/gems/hush](${SITE}/gems/hush)`,
  },
  {
    group: "Links",
    title: "A link with text",
    check: "A link with its own text stays a link, alone or in a sentence.",
    md: `[Hush, the new game](${SITE}/gems/hush)

[Hush](${SITE}/gems/hush) is a quiet lights-out puzzle.`,
  },
  {
    group: "Links",
    title: "In a sentence",
    check: "A URL in the middle of text is an ordinary link.",
    md: `Play it at ${SITE}/gems/hush when you have a minute.`,
  },
  {
    group: "Links",
    title: "In a list",
    check: "A URL alone in a list item stays a link, so a list of links never turns into a stack of cards.",
    md: `- ${SITE}/gems/hush
- ${SITE}/gems/blocks`,
  },
  {
    group: "Links",
    title: "In a quote",
    check: "A URL alone in a plain quote stays a link.",
    md: `> ${SITE}/gems/hush`,
  },
  {
    group: "Not embedded yet",
    title: "A page that isn't an artifact",
    check: "One of the site's notes: a link, until preview cards arrive.",
    md: `${SITE}/notes/portable-content-format`,
  },
  {
    group: "Not embedded yet",
    title: "A page that doesn't exist",
    check: "A site URL with nothing there: a link (goatboat's check will reject it).",
    md: `${SITE}/gems/no-such-game`,
  },
  {
    group: "Not embedded yet",
    title: "Another site",
    check: "Any other host: a link, until YouTube and preview cards arrive.",
    md: `https://github.com/remarkjs/remark-gfm`,
  },
];

const groups = [...new Set(cases.map((c) => c.group))];

/** Embeds: each way of writing a link alone on its line, which embed and which stay links. */
export default function EmbedsPage() {
  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        A full URL alone in its paragraph is an embed, chosen by what it names; any link written as{" "}
        <InlineCode>[text](url)</InlineCode> stays a link. So far one kind embeds: one of the site's artifacts, as a
        card that plays it.
      </Paragraph>
      {groups.map((group) => (
        <Fragment key={group}>
          <H2>{group}</H2>
          {cases
            .filter((c) => c.group === group)
            .map(({ title, check, md }) => (
              <Fragment key={title}>
                <H3>{title}</H3>
                <Paragraph>{check}</Paragraph>
                <MarkdownExample source={md} />
              </Fragment>
            ))}
        </Fragment>
      ))}
    </PageLayout>
  );
}
