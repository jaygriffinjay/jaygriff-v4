// goatboat: d94aff01-af28-4c54-bf07-56b2750f2b02
import { H2, InlineCode, List, ListItem, Muted, Paragraph } from "@/components/typography";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { FramesDemo } from "./frames-demo";

/** Candidate bars and frames for artifacts, each around the same stand-in game and shown in the three places an artifact appears. */
export default function ArtifactControlsPage() {
  return (
    <PageLayout>
      <PageHeader intro="Candidate bars and frames for artifacts that need controls people can find, shown where artifacts actually appear." />
      <Paragraph>
        An artifact appears in three places, so every design is shown in all three. In a card in a feed it is just the
        picture and a fullscreen button. On its own page it gets the whole design, or only a light version of it. In
        fullscreen it gets all of it, filling the screen; the button on the card or the page opens that.
      </Paragraph>
      <Paragraph>
        Every demo wraps the same stand-in game: balls bouncing in a canvas, with a score in its top-right corner and a
        hint in its bottom-left. Nothing here is drawn over the game, so those corners stay clear. Controls that act on
        the artifact (pause, sound, restart, fullscreen) are kept apart from information about it (its description, how to
        play, its page, more artifacts, the homepage), which some designs tuck behind an ellipsis that opens on hover,
        on keyboard focus or on a tap.
      </Paragraph>
      <Paragraph>
        Pause and sound only mean something when the artifact says it supports them, by listening for a message such as{" "}
        <InlineCode>jaygriff:artifact-command</InlineCode>. The last demo shows the top strip on an artifact that doesn't.
      </Paragraph>

      <H2>Top strip</H2>
      <Muted>
        A slim bar above the game with its name, a one-line how-to and every button. Costs 2.75rem of height, and the
        same bar works on a page and in fullscreen.
      </Muted>
      <FramesDemo design="top" />

      <H2>Bottom bar</H2>
      <Muted>
        The same strip under the game, like an emulator's status bar. In thumb reach on a phone, but easy to scroll past
        on a page.
      </Muted>
      <FramesDemo design="bottom" />

      <H2>Strip with an info card</H2>
      <Muted>
        The name at the left, the controls at the right, then an ellipsis. Hover it for the description and the links. The
        strip stays slim because the how-to and the links wait until they are asked for.
      </Muted>
      <FramesDemo design="infoStrip" />

      <H2>Arcade cabinet</H2>
      <Muted>
        A purple cabinet around the game: a lit marquee with its name, rails down the sides, and a deck of labelled buttons
        with the how-to. The light version keeps the marquee and the deck and drops the body and rails.
      </Muted>
      <FramesDemo design="cabinet" />

      <H2>Monitor</H2>
      <Muted>
        A thick grey bezel with rounded glass, and a chin that carries the name, a power light and the controls, with the
        info card opening upward. The light version is a thin bezel.
      </Muted>
      <FramesDemo design="monitor" />

      <H2>Handheld console</H2>
      <Muted>
        A red console with the game between two clusters of round keys: pause, sound and restart on the left, help,
        fullscreen and the info ellipsis on the right. The light version, and any narrow screen, puts the keys in a row
        under the game.
      </Muted>
      <FramesDemo design="handheld" />

      <H2>Window</H2>
      <Muted>
        A desktop window: traffic lights at the left (restart, pause, fullscreen), the name in the middle, pause, sound
        and the info ellipsis at the right, and a status bar with the how-to. The light version is the title bar alone.
      </Muted>
      <FramesDemo design="window" />

      <H2>Sea glass bars</H2>
      <Paragraph>
        The next four use the glass language from the new design system (the glasscn components and the player's glass
        settings): a surface is a tint that fades from top to bottom over a blur and a saturation lift, with a hairline
        edge and a soft shadow. Glass only reads against something busy, so each design paints a ground around the game
        for the glass to sit on, and nothing is drawn over the game itself.
      </Paragraph>
      <Muted>
        The Azul preset: a deep blue ground with a wash of light from the top, and a bar of sea glass inset above and
        below the game, 16px from the edges as in the player. The light version keeps one bar.
      </Muted>
      <FramesDemo design="sea" />

      <H2>Frosted mat</H2>
      <Muted>
        The Frosted preset: a thick pane of white glass with grain and a bright top edge around the game, like a mat
        around a print, over drifting colour. The name and the info ellipsis are on its top edge and the controls on
        its bottom edge. The light version is a thin mat with one row.
      </Muted>
      <FramesDemo design="mat" />

      <H2>Liquid dock</H2>
      <Muted>
        The Liquid look in plain CSS, without the real refraction that only Chromium can do: a sheen that drifts, a
        bevel of light along the edges, and strong saturation. The game fills the ground, with the name and how-to in
        chips above it and a round dock below it for the controls. The light version is the dock alone.
      </Muted>
      <FramesDemo design="liquid" />

      <H2>Dark dock</H2>
      <Muted>
        The liquid dock's layout with the site's own look: a dark bar centred under the game, as wide as what's on it,
        with the name, the controls and the ellipsis. The dock, the game's box and the buttons' highlights share one
        rounding. With a mouse the ellipsis opens its card on hover; on a touch screen, which can't hover, it opens a
        drawer on a phone and a panel on a tablet.
      </Muted>
      <FramesDemo design="darkDock" />

      <H2>Smoked pane</H2>
      <Muted>
        The Smoked preset over the Charcoal ground, with an ember glowing low on the left. Bands of smoked glass on all
        four sides of the game, like the frame of a picture: the name and ellipsis above, the how-to and controls below.
        The light version is the bottom band alone.
      </Muted>
      <FramesDemo design="smoked" />

      <H2>Top strip on a plain artifact</H2>
      <Muted>The same strip when the artifact reports no pause or sound.</Muted>
      <FramesDemo design="top" plain title="A plain artifact" />

      <H2>What to look at</H2>
      <List>
        <ListItem>In a card, is the fullscreen button enough, and does it say what the artifact will look like when opened?</ListItem>
        <ListItem>On the page, is the full frame too much around the game, and does the light version still feel like the same design?</ListItem>
        <ListItem>In fullscreen, does the frame feel like a place the artifact lives, or does it waste the screen?</ListItem>
        <ListItem>Would someone who didn't know there were controls find them without being told?</ListItem>
        <ListItem>How much of a phone screen does each one take? Try the narrow widths.</ListItem>
        <ListItem>Which of these would still suit a visualization with no game controls at all?</ListItem>
      </List>
    </PageLayout>
  );
}
