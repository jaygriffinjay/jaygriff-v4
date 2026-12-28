// goatboat: 3fe184d7-0bba-4782-938f-043ce14c7449
import { H2, H3, Muted, Paragraph } from "@/components/typography";
import { Callout } from "@/components/site/callout";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { Facts, Keys, LoseTheBox, Now, OneMore, OneRow, ProjectOnTop, Signed } from "./designs";
import { ChoicesProvider, Frame, Switches } from "./words";

/** A test page: a note's whole header, with my own words out in the open and the buttons that open more as part of it. */
export default function OwnWordsDesignsPage() {
  return (
    <PageLayout>
      <PageHeader
        title="Note header designs"
        intro="The top of a note as one thing: title, my own words, who and when, and the buttons that open more."
      />
      <Callout kind="note" title="TL;DR">
        A design test for the top of the notes on this site: the title, a line I wrote myself, and the buttons around
        them. The notes now use number 4.
      </Callout>
      <Paragraph>
        On a phone, a note's header was three separate things: two outlined buttons, the title and description, and
        a dotted author row in another font. From 3 on, every design has one style for everything you can press, and
        keeps my words in their bubble with no box. On a desktop the sidebar and the contents list replace two of the
        buttons, so most of the difference is on a phone. Only the title in 1 and More in 8 really open. The longer
        words are made up.
      </Paragraph>
      <ChoicesProvider>
        <Switches />

        <H2>To beat</H2>
        <H3>1. As it was</H3>
        <Muted>The title opens my words.</Muted>
        <Frame>
          <Now />
        </Frame>
        <H3>2. Lose the box</H3>
        <Muted>My words are always out. The buttons haven't changed.</Muted>
        <Frame>
          <LoseTheBox />
        </Frame>

        <H2>New</H2>
        <H3>3. One row</H3>
        <Muted>The two buttons join the author row and take its look, so the page starts with its title.</Muted>
        <Frame>
          <OneRow />
        </Frame>
        <H3>4. Project on top (chosen)</H3>
        <Muted>The buttons stay over the title, but quieter, and the first one says which project you're in.</Muted>
        <Frame>
          <ProjectOnTop />
        </Frame>
        <H3>5. Signed</H3>
        <Muted>My name and the date sign the bubble, so my face isn't followed by a second little person.</Muted>
        <Frame>
          <Signed />
        </Frame>
        <H3>6. Keys</H3>
        <Muted>The dotted line at the end becomes a strip of three keys, the easiest to hit with a thumb.</Muted>
        <Frame>
          <Keys />
        </Frame>
        <H3>7. Facts</H3>
        <Muted>Everything as a small table with dotted leaders, so each button also tells you its answer.</Muted>
        <Frame>
          <Facts />
        </Frame>
        <H3>8. One More</H3>
        <Muted>The shortest. More opens the dotted line into a box, the way the title does now.</Muted>
        <Frame>
          <OneMore />
        </Frame>
      </ChoicesProvider>
    </PageLayout>
  );
}
