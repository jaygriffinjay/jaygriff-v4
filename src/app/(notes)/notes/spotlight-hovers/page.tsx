// goatboat: 3d4aafc7-bac3-40d1-a807-557f238d138f
import { Fragment } from "react";
import NextLink from "next/link";
import { CalendarDaysIcon, LayersIcon, ListIcon, TagsIcon, UserRoundIcon } from "lucide-react";
import { H2, InlineCode, Muted, Paragraph } from "@/components/typography";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { cn } from "@/lib/utils";
import { SpotlightArea } from "./spotlight-area";
import styles from "./page.module.css";

/** One style to try: its name, what it does, its class, and whether its chips carry a blue copy of their contents for the light to reveal. */
type Option = { name: string; note: string; className: string; glow?: boolean };

// The control chips (the top row): today's, then spotlights that follow the cursor
const chipOptions: Option[] = [
  { name: "Current", note: "The whole ring and the text turn blue.", className: styles.chipCurrent },
  {
    name: "Spotlight rim",
    note: "The ring stays grey; a blue light follows the cursor along it. The text turns blue.",
    className: styles.chipRim,
  },
  {
    name: "Spotlight over blue",
    note: "The ring turns a dim blue, with a light in the hover blue following the cursor.",
    className: styles.chipRimBlue,
  },
  {
    name: "Separator blue ring",
    note: "No light: the ring turns the separators' subtle blue, and the text turns blue.",
    className: styles.chipSeparatorBlue,
  },
  {
    name: "Spotlight on text and ring",
    note: "Nothing turns blue all at once: the light colours the text, the icon and the ring together, only near the cursor.",
    className: styles.chipGlow,
    glow: true,
  },
];

// The invisible chips (the byline): no ring at rest
const bareOptions: Option[] = [
  { name: "Current", note: "The whole ring appears in blue, and the text turns blue.", className: styles.bareCurrent },
  {
    name: "Spotlight rim",
    note: "Only the stretch of ring near the cursor appears, fading out round the rest.",
    className: styles.bareRim,
  },
  {
    name: "Wide spotlight",
    note: "The same with a bigger light, so most of the ring shows, brightest nearest the cursor.",
    className: styles.bareRimWide,
  },
  {
    name: "Separator blue ring",
    note: "No light: a ring in the separators' subtle blue appears, and the text turns blue.",
    className: styles.bareSeparatorBlue,
  },
  {
    name: "Spotlight on text and ring",
    note: "The light colours the text and the icon as well as the ring, only near the cursor; the rest stays grey.",
    className: styles.bareGlow,
    glow: true,
  },
];

// Text links
const linkOptions: Option[] = [
  { name: "Current", note: "The standard link: a solid blue block.", className: styles.linkCurrent },
  {
    name: "Revealed underline",
    note: "No block: the text turns blue, and a 64px stretch of underline with hard ends follows the cursor, on its line only.",
    className: styles.linkUnderline,
  },
  {
    name: "Revealed over faint",
    note: "The same, over a faint blue underline under the whole link.",
    className: styles.linkUnderlineFaint,
  },
  { name: "Thick", note: "A 2px line instead of 1.25px.", className: styles.linkUnderlineThick },
  { name: "Thin", note: "A 1px line.", className: styles.linkUnderlineThin },
  { name: "Hairline", note: "A 0.75px line, a hair finer than 1px.", className: styles.linkUnderlineHairline },
  {
    name: "Separator blue",
    note: "The line in the separators' subtle blue; the text still turns the bright blue.",
    className: styles.linkUnderlineSeparator,
  },
  {
    name: "Lower",
    note: "Further below the text, about where the blue block's bottom edge would be.",
    className: styles.linkUnderlineLow,
  },
  {
    name: "On the edge",
    note: "Right at the bottom of the descenders (the g, p and y), with no gap below them.",
    className: styles.linkUnderlineEdge,
  },
  {
    name: "Close",
    note: "Where a browser's own underline sits: a little under the baseline, crossing the descenders.",
    className: styles.linkUnderlineClose,
  },
  { name: "Closest", note: "Just under the baseline.", className: styles.linkUnderlineClosest },
  {
    name: "Quiet",
    note: "Thin, close and separator blue together.",
    className: styles.linkUnderlineQuiet,
  },
];

// The separator blue's strengths: the separator itself (25% of the primary blue), then stronger
const strengths = [
  { label: "25%, the separator", className: "" },
  { label: "30%", className: styles.sep30 },
  { label: "40%", className: styles.sep40 },
  { label: "50%", className: styles.sep50 },
  { label: "60%", className: styles.sep60 },
];

/** One option per strength of the separator blue, for a style that colours with it. */
const byStrength = (base: string, note: string): Option[] =>
  strengths.map((s) => ({ name: s.label, note, className: cn(base, s.className) }));

// Faint fills inside the 25% separator ring on hover, from none up
const fills = [
  { label: "No fill", note: "The ring and text only, as on the site now.", className: "" },
  { label: "1%", note: "A fill of 1% of the bright blue.", className: styles.fill1 },
  { label: "2%", note: "A fill of 2% of the bright blue.", className: styles.fill2 },
  { label: "3%", note: "A fill of 3% of the bright blue.", className: styles.fill3 },
  { label: "5%", note: "A fill of 5% of the bright blue.", className: styles.fill5 },
];

const byFill = (base: string): Option[] =>
  fills.map((f) => ({ name: f.label, note: f.note, className: cn(base, f.className) }));

// The separator underline at different lengths, at the separator's own strength
const lengthOptions: Option[] = [
  { name: "48px", note: "A short stretch.", className: cn(styles.linkUnderlineSeparator, styles.reach48) },
  { name: "64px", note: "Today's stretch.", className: cn(styles.linkUnderlineSeparator, styles.reach64) },
  { name: "96px", note: "A longer stretch.", className: cn(styles.linkUnderlineSeparator, styles.reach96) },
  { name: "128px", note: "Longer still.", className: cn(styles.linkUnderlineSeparator, styles.reach128) },
  {
    name: "Whole link",
    note: "No stretch: the whole link is underlined on hover.",
    className: cn(styles.linkUnderlineSeparator, styles.reachWhole),
  },
];

// The final link section: the whole link underlined in the separator blue, by distance from the text and thickness
const distances = [
  { label: "Close", note: "Where a browser's own underline sits: a little under the baseline, crossing the descenders.", className: styles.posClose },
  { label: "On the edge", note: "Right at the bottom of the descenders (the g, p and y).", className: styles.posEdge },
  { label: "Below", note: "A little gap under the descenders.", className: styles.posBelow },
  { label: "Low", note: "About where the blue block's bottom edge would be.", className: styles.posLow },
];
const thicknesses = [
  { label: "0.75px", className: styles.thick075 },
  { label: "1px", className: styles.thick1 },
  { label: "1.25px", className: styles.thick125 },
  { label: "2px", className: styles.thick2 },
];

// The narrowed section: the two closest distances, from the 2px line up and from 60% up to the full blue
const closeDistances = distances.slice(0, 2);
const heavyThicknesses = [
  { label: "2px", className: styles.thick2 },
  { label: "2.5px", className: styles.thick25 },
  { label: "3px", className: styles.thick3 },
  { label: "3.5px", className: styles.thick35 },
];
const strongStrengths = [
  { label: "60%", className: styles.sep60 },
  { label: "70%", className: styles.sep70 },
  { label: "80%", className: styles.sep80 },
  { label: "90%", className: styles.sep90 },
  { label: "100%, the full blue", className: styles.sep100 },
];

// The sample chips' contents
const controls = [
  { icon: LayersIcon, label: "Also in this project" },
  { icon: ListIcon, label: "On this page" },
];
const metadata = [
  { icon: UserRoundIcon, label: "Jay Griffin" },
  { icon: CalendarDaysIcon, label: "Dec 7, 2026" },
  { icon: TagsIcon, label: "Related · 4" },
];

/**
 * A chip: its icon and label, and with `glow`, the same again in a blue copy on top for the light to reveal. The copy
 * lies exactly over the original, so the light only recolours what's under it.
 */
function Chip({
  icon: Icon,
  label,
  className,
  glow,
}: {
  icon: typeof LayersIcon;
  label: string;
  className: string;
  glow?: boolean;
}) {
  return (
    <button type="button" data-spotlight className={className}>
      <Icon aria-hidden="true" className={styles.icon} />
      {label}
      {glow && (
        <span aria-hidden="true" className={styles.glow}>
          <Icon className={styles.icon} />
          {label}
        </span>
      )}
    </button>
  );
}

/** A row of control chips in one style. */
function Chips({ className, glow }: Omit<Option, "name" | "note">) {
  return (
    <div className={styles.row}>
      {controls.map((part) => (
        <Chip key={part.label} {...part} className={className} glow={glow} />
      ))}
    </div>
  );
}

/** A byline in one style, with the short rules between its parts. */
function Byline({ className, glow }: Omit<Option, "name" | "note">) {
  return (
    <div className={cn(styles.row, styles.byline)}>
      {metadata.map((part, i) => (
        <Fragment key={part.label}>
          {i > 0 && <span aria-hidden="true" className={styles.divider} />}
          <Chip {...part} className={className} glow={glow} />
        </Fragment>
      ))}
    </div>
  );
}

/** A sentence with links in one style: short ones and a long one. */
function Links({ className }: Omit<Option, "name" | "note">) {
  return (
    <Paragraph>
      The{" "}
      <NextLink href="/notes" data-spotlight className={className}>
        notes
      </NextLink>{" "}
      cover how this site is built, from the{" "}
      <NextLink href="/notes/header-controls" data-spotlight className={className}>
        header's controls and metadata
      </NextLink>{" "}
      to the{" "}
      <NextLink href="/notes/outline-smoothing" data-spotlight className={className}>
        outline
      </NextLink>{" "}
      round each chip.
    </Paragraph>
  );
}

/** A group of options: the heading, then each option's name, note and sample. */
function Group({
  title,
  intro,
  options,
  Sample,
}: {
  title: string;
  intro: string;
  options: Option[];
  Sample: (props: Omit<Option, "name" | "note">) => React.ReactNode;
}) {
  return (
    <section className={styles.group}>
      <H2>{title}</H2>
      <Muted>{intro}</Muted>
      {options.map((option) => (
        <div key={option.name} className={styles.option}>
          <p className={styles.optionName}>{option.name}</p>
          <Muted>{option.note}</Muted>
          <Sample className={option.className} glow={option.glow} />
        </div>
      ))}
    </section>
  );
}

type Setting = { label: string; className: string };

/**
 * A link section of whole underlines on hover, with the text blue. One grid per distance from the text; in each, a row
 * per thickness and a column per strength, each cell a sample link to hover.
 */
function UnderlineGrids({
  title,
  intro,
  distances,
  thicknesses,
  strengths,
}: {
  title: string;
  intro: string;
  distances: (Setting & { note: string })[];
  thicknesses: Setting[];
  strengths: Setting[];
}) {
  return (
    <section className={styles.group}>
      <H2>{title}</H2>
      <Muted>{intro}</Muted>
      {distances.map((distance) => (
        <div key={distance.label} className={styles.option}>
          <p className={styles.optionName}>{distance.label}</p>
          <Muted>{distance.note}</Muted>
          <div className={styles.finalGrid}>
            <span />
            {strengths.map((s) => (
              <span key={s.label} className={styles.finalLabel}>
                {s.label}
              </span>
            ))}
            {thicknesses.map((t) => (
              <Fragment key={t.label}>
                <span className={styles.finalLabel}>{t.label}</span>
                {strengths.map((s) => (
                  <span key={s.label} className={styles.finalCell}>
                    <NextLink
                      href="/notes"
                      className={cn(
                        styles.linkUnderlineSeparator,
                        styles.reachWhole,
                        distance.className,
                        t.className,
                        s.className,
                      )}
                    >
                      typography
                    </NextLink>
                  </span>
                ))}
              </Fragment>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

/** Hover styles with a light that follows the cursor, for chips, the byline's invisible chips and links: a test page. */
export default function SpotlightHoversPage() {
  return (
    <PageLayout hideRelated hideToc>
      <PageHeader
        meta={false}
        intro="Hover styles where a light follows the cursor, for the header's chips, the byline's invisible chips and text links, beside today's."
      />
      <Paragraph>
        Move the pointer slowly across each one. The pointer's position goes straight to CSS variables, with no
        re-renders (<InlineCode>spotlight-area.tsx</InlineCode>); the light is a radial gradient that fades a blue
        layer in and out round the pointer (<InlineCode>page.module.css</InlineCode>).
      </Paragraph>
      <SpotlightArea>
        <Group
          title="Control chips"
          intro="The top row's buttons: a hairline ring at rest."
          options={chipOptions}
          Sample={Chips}
        />
        <Group
          title="Invisible chips"
          intro="The byline's parts: no ring at rest."
          options={bareOptions}
          Sample={Byline}
        />
        <Group title="Links" intro="Inline text links." options={linkOptions} Sample={Links} />
        <Group
          title="Separator underline: length"
          intro="The revealed underline in the separators' blue, at different lengths."
          options={lengthOptions}
          Sample={Links}
        />
        <Group
          title="Separator underline: strength"
          intro="The 64px revealed underline in the separators' blue at 25% of the bright blue, then stronger."
          options={byStrength(styles.linkUnderlineSeparator, "A 64px stretch of underline round the cursor.")}
          Sample={Links}
        />
        <Group
          title="Separator bar outline"
          intro="Links with no fill: the text turns blue inside a thin outline, where the block's edge would be."
          options={byStrength(styles.linkBar, "An outline round the link, at this strength.")}
          Sample={Links}
        />
        <Group
          title="Separator ring: control chips"
          intro="The top row's chips: on hover the ring turns the separators' blue, at each strength, and the text blue."
          options={byStrength(styles.chipSeparatorBlue, "The grey ring turns blue at this strength.")}
          Sample={Chips}
        />
        <Group
          title="Separator ring: invisible chips"
          intro="The byline's parts: on hover a ring appears in the separators' blue, at each strength, and the text turns blue."
          options={byStrength(styles.bareSeparatorBlue, "A ring appears at this strength.")}
          Sample={Byline}
        />
        <Group
          title="Faint fill: control chips"
          intro="The 25% separator ring with a faint blue fill inside on hover. Does a fill read as quieter than the darkening the ring alone seems to cause?"
          options={byFill(styles.chipSeparatorBlue)}
          Sample={Chips}
        />
        <Group
          title="Faint fill: invisible chips"
          intro="The same fills on the byline's parts, which have no ring at rest."
          options={byFill(styles.bareSeparatorBlue)}
          Sample={Byline}
        />
        <UnderlineGrids
          title="Final: whole underline in separator blue"
          intro="The link hover being honed in on: no block, the text turns blue, and the whole link gets an underline in the separators' blue. Hover each cell. Rows are the line's thickness, columns its strength (25% is the separator itself), and each grid a distance from the text."
          distances={distances}
          thicknesses={thicknesses}
          strengths={strengths}
        />
        <UnderlineGrids
          title="Narrowed: thicker and stronger"
          intro="From the favourite so far, 2px at 60%, Close and On the edge: thicker lines up to 3.5px, and stronger blues up to the full primary."
          distances={closeDistances}
          thicknesses={heavyThicknesses}
          strengths={strongStrengths}
        />
      </SpotlightArea>
    </PageLayout>
  );
}
