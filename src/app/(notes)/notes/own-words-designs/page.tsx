// goatboat: 3fe184d7-0bba-4782-938f-043ce14c7449
import { H2, H3, Muted, Paragraph } from "@/components/typography";
import { PageByline } from "@/components/site/page-byline";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { getContentByPath } from "@/lib/goatboat";
import {
  AsPost,
  BareBubble,
  BigWords,
  DividingLine,
  DottedBubble,
  FaceBesideTitle,
  Faces,
  InPlaceOfDescription,
  NowOpened,
  PhotoPanel,
  WordsFirst,
} from "./designs";
import { WordsProvider, WordsSwitch } from "./words";
import styles from "./page.module.css";

/** The note every design is the top of, for its author, date and related notes */
const SAMPLE = "/notes/summary-fields";

/** Round a design, so it reads as a piece of another page */
function Frame({ children }: { children: React.ReactNode }) {
  return <div className={styles.frame}>{children}</div>;
}

/** A test page: my own words always showing in a note's header, instead of behind its title. */
export default async function OwnWordsDesignsPage() {
  // The real byline, or none if goatboat fails
  const page = await getContentByPath(SAMPLE).catch(() => null);
  const byline = page && !("redirectTo" in page) ? <PageByline item={page.item} /> : null;

  return (
    <PageLayout>
      <PageHeader intro="My own words out in the open on a note, instead of behind its title." />
      <Paragraph>
        On a note that's mostly AI-generated, the line I wrote myself is the part most worth reading, and right now it's
        hidden until you click the title. Each design below shows it all the time, on the same note. The one line is what
        I really wrote; the longer ones are made up, to see how each design holds up with more in it.
      </Paragraph>
      <WordsProvider>
        <WordsSwitch />

        <H2>Now</H2>
        <Muted>What the title opens today, if it were simply left open: a bubble in a box, and mostly empty.</Muted>
        <Frame>
          <NowOpened byline={byline} />
        </Frame>

        <H2>Close to now</H2>
        <H3>1. Lose the box</H3>
        <Muted>The same bubble, with the plain dotted line back under it.</Muted>
        <Frame>
          <BareBubble byline={byline} />
        </Frame>
        <H3>2. The dotted line is the bubble</H3>
        <Muted>One shape instead of two, and a face big enough for its dots to be sharp.</Muted>
        <Frame>
          <DottedBubble byline={byline} />
        </Frame>

        <H2>Right under the title</H2>
        <H3>3. Words first, description after</H3>
        <Muted>Bigger and brighter than anything but the title. The description steps back to gray.</Muted>
        <Frame>
          <WordsFirst byline={byline} />
        </Frame>
        <H3>4. In place of the description</H3>
        <Muted>The quietest: your line takes its spot and its look. The description stays in lists and search.</Muted>
        <Frame>
          <InPlaceOfDescription byline={byline} />
        </Frame>
        <H3>5. Your face beside the title</H3>
        <Muted>The title and the words both come from you, so the author row drops your name.</Muted>
        <Frame>
          <FaceBesideTitle byline={byline} />
        </Frame>

        <H2>Louder</H2>
        <H3>6. Just the words, large</H3>
        <Muted>No face and no bubble. The author row under them is the signature.</Muted>
        <Frame>
          <BigWords byline={byline} />
        </Frame>
        <H3>7. Leaning out of a panel</H3>
        <Muted>The real photo, which is the least AI-looking thing on the page.</Muted>
        <Frame>
          <PhotoPanel byline={byline} />
        </Frame>
        <H3>8. Like a post</H3>
        <Muted>Your photo, name and date over what you said, with the AI's description down in the page.</Muted>
        <Frame>
          <AsPost byline={byline} />
        </Frame>
        <H3>9. A line between you and the AI</H3>
        <Muted>The dotted line says who wrote what. Its words would follow the note's authorship.</Muted>
        <Frame>
          <DividingLine byline={byline} />
        </Frame>

        <H2>Which face</H2>
        <Muted>
          The dots you have now, the same dots at a size where each one lands on whole pixels, and the photo they're
          made from.
        </Muted>
        <Frame>
          <Faces />
        </Frame>
      </WordsProvider>
    </PageLayout>
  );
}
