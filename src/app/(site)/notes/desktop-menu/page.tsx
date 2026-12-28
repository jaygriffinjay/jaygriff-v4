// goatboat: 6c823d85-efad-426f-aac5-9aae10d879ca
import { H2, Muted, Paragraph } from "@/components/typography";
import { FullBleed } from "@/components/layout/FullBleed";
import { Callout } from "@/components/site/callout";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { menuData } from "@/lib/menu";
import { Desktop, LinksProvider, LinksSwitch } from "./designs";

/** A test page: the phone menu's sections as a menu for a desktop, five ways, each in a window as wide as the real one. */
export default async function DesktopMenuPage() {
  const data = await menuData().catch(() => "failed" as const);
  return (
    // the site's frame, with no columns beside the page: a full-width block needs it centred
    <PageLayout hideRelated hideToc siteFrame>
      <PageHeader title="Desktop menu" intro="The phone menu's sections, as a menu for a computer." />
      <Callout kind="note" title="TL;DR">
        <Paragraph>
          The phone menu's sections, brought to a computer five ways. The winner: dropdowns. They're in the real navbar
          now, as cards that open when you hover over a link, while a click still goes to the page.
        </Paragraph>
      </Callout>
      <Paragraph>
        Each of these is a mock window as wide as yours, with the navbar over a stand-in page, so it's best on a
        computer. The menu starts open; the arrow in the navbar closes and opens it. What's in the sections is real, so
        games play and links go to their pages.
      </Paragraph>

      <LinksProvider>
        <LinksSwitch />

        <H2>Full page</H2>
        <Muted>
          The phone menu's wide design, covering everything, in the site's own column. Nothing else to look at, but the
          page you were on is gone while it's open.
        </Muted>
        <FullBleed>
          <Desktop design="full" data={data} />
        </FullBleed>

        <H2>Drop panel</H2>
        <Muted>
          The same two halves, dropping down from the navbar over a dimmed page. It's only as tall as what's in it, and
          a click beside it closes it.
        </Muted>
        <FullBleed>
          <Desktop design="drop" data={data} />
        </FullBleed>

        <H2>Dropdowns (chosen)</H2>
        <Muted>
          No menu button: each navbar link opens its own section under it. Once one is open, moving along the links
          switches between them. Contact is under About.
        </Muted>
        <FullBleed>
          <Desktop design="dropdowns" data={data} />
        </FullBleed>

        <H2>Side panel</H2>
        <Muted>The phone's narrow design, exactly as it is, sliding in at the right. The page stays readable beside it.</Muted>
        <FullBleed>
          <Desktop design="side" data={data} />
        </FullBleed>

        <H2>Everything at once</H2>
        <Muted>A computer has the room, so nothing to open: every section is there, in three columns.</Muted>
        <FullBleed>
          <Desktop design="board" data={data} />
        </FullBleed>
      </LinksProvider>
    </PageLayout>
  );
}
