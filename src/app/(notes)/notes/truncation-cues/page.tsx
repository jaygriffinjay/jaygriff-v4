// goatboat: 9d6c24fb-8883-4c60-971c-21e46c25448c
import { H2, Muted, Paragraph } from "@/components/typography";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { listContent, listNotes } from "@/lib/goatboat";
import { DemoCards, type DemoPage, type Tune } from "./demo-cards";

// The dots the colour and shadow rows share, so each of those rows changes one thing. A radius is out of a dot 7 wide
const ROUND: Tune = { dot: "3.5px", radius: "3.5px" };
// The white square dots the size rows start from, and the even shadow every row had before a stronger one was chosen
const SQUARE: Tune = { radius: "0", color: "#fff", full: "100%" };
const WHITE: Tune = { ...ROUND, color: "#fff", full: "100%" };

// The three longest summaries, which get cut, and the shortest, which fits and so should get no cue
function sample<T extends DemoPage>(items: T[]) {
  const byLength = items
    .filter((item) => item.description)
    .sort((a, b) => b.description!.length - a.description!.length);
  return byLength.length > 3 ? [...byLength.slice(0, 3), byLength[byLength.length - 1]] : byLength;
}

/** Ways for a card to say "there's more, click me" where its summary is cut off, each tried on rows of the Related section's cards. */
export default async function TruncationCuesPage() {
  const [artifactList, noteList] = await Promise.all([listContent({ type: "artifact" }), listNotes()]);
  // Artifacts have pictures; notes are the article cards, which are text only
  const artifacts = sample(artifactList.filter((item) => item.cover));
  const articles = sample(noteList);

  return (
    <PageLayout hideRelated>
      <PageHeader intro="Ways for a card to say there's more to read where its summary is cut off." />
      <Paragraph>
        Each design is shown on the cards the Related section uses, in two rows: artifacts, which have pictures, then
        articles, which are text only. In each row three summaries are too long to fit, and the last one fits, so it
        should never get a cue. YouTube does this once on a page, on a video's description; here it repeats on every
        card, which is the thing to judge.
      </Paragraph>

      <Paragraph>
        The bright ellipsis was chosen, so the first four sections refine it, on article cards. Its dots are drawn, not
        typed, since the font's own ellipsis has square dots at one size. Each section changes one thing; the endings
        tried before it come after. The pick, now on the site: round 3.5px dots in the link blue, with the medium
        shadow made a little stronger.
      </Paragraph>

      <section>
        <H2>Dot size</H2>
        <Muted>Square and white, from about the size of the font's own dots upward.</Muted>
        <DemoCards cue="ellipsis" pages={articles} label="2.5px" tune={{ ...SQUARE, dot: "2.5px" }} />
        <DemoCards cue="ellipsis" pages={articles} label="3px" tune={{ ...SQUARE, dot: "3px" }} />
        <DemoCards cue="ellipsis" pages={articles} label="3.5px" tune={{ ...SQUARE, dot: "3.5px" }} />
        <DemoCards cue="ellipsis" pages={articles} label="4.5px" tune={{ ...SQUARE, dot: "4.5px" }} />
      </section>

      <section>
        <H2>Dot shape</H2>
        <Muted>All white and 3.5px, since a smaller dot is too small to show its shape.</Muted>
        <DemoCards cue="ellipsis" pages={articles} label="Square" tune={{ ...WHITE, radius: "0" }} />
        <DemoCards cue="ellipsis" pages={articles} label="Rounded corners" tune={{ ...WHITE, radius: "2.1px" }} />
        <DemoCards cue="ellipsis" pages={articles} label="Round" tune={WHITE} />
      </section>

      <section>
        <H2>Dot colour</H2>
        <Muted>All round and 3.5px.</Muted>
        <DemoCards cue="ellipsis" pages={articles} label="Pure white" tune={WHITE} />
        <DemoCards cue="ellipsis" pages={articles} label="Heading white" tune={{ ...WHITE, color: "var(--heading)" }} />
        <DemoCards
          cue="ellipsis"
          pages={articles}
          label="The summary's own grey"
          tune={{ ...WHITE, color: "var(--muted-foreground)" }}
        />
        <DemoCards cue="ellipsis" pages={articles} label="Link blue" tune={{ ...WHITE, color: "var(--primary)" }} />
        <DemoCards cue="ellipsis" pages={articles} label="Hover blue, a step deeper" tune={{ ...WHITE, color: "var(--hover)" }} />
      </section>

      <section>
        <H2>Shadow</H2>
        <Muted>How far the shadow reaches back over the last letters, and how much of them it hides. Round white 3.5px dots.</Muted>
        <DemoCards cue="ellipsis" pages={articles} label="None" tune={{ ...WHITE, fade: "0px" }} />
        <DemoCards cue="ellipsis" pages={articles} label="Short, about two letters" tune={{ ...WHITE, fade: "1rem" }} />
        <DemoCards cue="ellipsis" pages={articles} label="Medium" tune={{ ...WHITE, fade: "2.25rem" }} />
        <DemoCards
          cue="ellipsis"
          pages={articles}
          label="Medium and a little stronger: the last letter or so is gone before the dots"
          tune={{ ...WHITE, fade: "2.25rem", full: "70%" }}
        />
        <DemoCards
          cue="ellipsis"
          pages={articles}
          label="Between those two, as on the site now"
          tune={{ ...WHITE, fade: "2.25rem", full: "80%" }}
        />
        <DemoCards cue="ellipsis" pages={articles} label="Long" tune={{ ...WHITE, fade: "4rem" }} />
        <DemoCards
          cue="ellipsis"
          pages={articles}
          label="Long and light: the last letters stay readable"
          tune={{ ...WHITE, fade: "4rem", strength: "60%" }}
        />
      </section>

      <section>
        <H2>The pick</H2>
        <Muted>What the Related section draws now, with nothing set here: round, link blue, 3.5px, with a shadow between medium and the stronger one.</Muted>
        <DemoCards cue="ellipsis" pages={articles} />
        <DemoCards cue="ellipsis" pages={artifacts} />
      </section>

      <section>
        <H2>Current</H2>
        <Muted>The browser's own ellipsis, in the same grey as the text.</Muted>
        <DemoCards cue="plain" pages={artifacts} />
        <DemoCards cue="plain" pages={articles} />
      </section>

      <section>
        <H2>Bright ellipsis</H2>
        <Muted>
          The chosen design, as the Related section now draws it: the last letters dim out, and a blue ellipsis
          sits straight after them, wherever the last line ends.
        </Muted>
        <DemoCards cue="ellipsis" pages={artifacts} />
        <DemoCards cue="ellipsis" pages={articles} />
      </section>

      <section>
        <H2>Ellipsis and more</H2>
        <Muted>The same fade, ending in a white "…more", as YouTube does under a video.</Muted>
        <DemoCards cue="more" pages={artifacts} />
        <DemoCards cue="more" pages={articles} />
      </section>

      <section>
        <H2>Blue arrow</H2>
        <Muted>The same fade, ending in an arrow in the link colour instead of an ellipsis.</Muted>
        <DemoCards cue="arrow" pages={artifacts} />
        <DemoCards cue="arrow" pages={articles} />
      </section>

      <section>
        <H2>Fade to the right</H2>
        <Muted>The last line dims out toward its end, with no ellipsis at all.</Muted>
        <DemoCards cue="fade" pages={artifacts} />
        <DemoCards cue="fade" pages={articles} />
      </section>

      <section>
        <H2>Fade downward</H2>
        <Muted>The whole last line dims, as if the text carried on below the card.</Muted>
        <DemoCards cue="fade-down" pages={artifacts} />
        <DemoCards cue="fade-down" pages={articles} />
      </section>

      <section>
        <H2>More on hover</H2>
        <Muted>
          Quiet until the card is pointed at: then the white "…more" fades in over the grey ellipsis. Only one card is loud
          at a time. A touch screen never shows it.
        </Muted>
        <DemoCards cue="hover-more" pages={artifacts} />
        <DemoCards cue="hover-more" pages={articles} />
      </section>

      <section>
        <H2>Open in the footer</H2>
        <Muted>
          The summary is left alone. Every card gets "Open →" beside its date, grey at rest and white when the card is
          pointed at, whether or not anything is cut.
        </Muted>
        <DemoCards cue="footer" pages={artifacts} />
        <DemoCards cue="footer" pages={articles} />
      </section>
    </PageLayout>
  );
}
