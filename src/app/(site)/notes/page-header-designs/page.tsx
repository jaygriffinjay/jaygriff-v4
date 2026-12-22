// goatboat: 7decf5a1-aca1-45e9-b95b-6c7d92c995ec
import { CapsLabel, H2, H3, Lead, Muted, Paragraph, Title } from "@/components/typography";
import { Callout } from "@/components/site/callout";
import { MenuDots } from "@/components/site/menu-dots";
import { ArticleHeader, PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { ParticleTitle, type DotGrid } from "@/components/site/particle-title";
import { getContentByPath } from "@/lib/goatboat";
import { ParticleCanvas } from "./particle-canvas";
import { ParticleText, type RepelEffect, type TextMode } from "./particle-text";
import { DissolveRule, ParticleField, TitleTrail, type DissolveProps, type FieldKind } from "./particles";
import styles from "./page.module.css";

type Sample = { title: string; intro: string; path: string };

/** The ways to try, each with what's different about it */
const options = [
  { id: "bigger", name: "Bigger", note: "The same parts, louder: a much larger, heavier, tighter title, a larger intro held to a short measure, and no rule." },
  { id: "sekuya", name: "Sekuya", note: "The title in the site name's display face, in capitals, so every page heading echoes the navbar." },
  { id: "eyebrow", name: "Eyebrow", note: "The page's address in small blue capitals over the title, and the rule in the separator blue." },
  { id: "centered", name: "Centred", note: "Title and intro centred, the intro's lines balanced, closed with a short blue rule instead of a full one." },
  { id: "gradient", name: "Gradient", note: "The title fades from the heading white into the link blue; the rest as now." },
  { id: "mono", name: "Terminal", note: "The title as a path in the code font, with a blue prompt before it, and the intro as a comment under it." },
  { id: "bar", name: "Accent bar", note: "A blue bar down the left of the title and intro, like a callout, and no rule." },
  { id: "glow", name: "Glow", note: "A soft blue light behind the header, fading into the page, with a bigger title: a small hero." },
] as const;

/** Flourishes: no new colours or faces, just marks in the site's blue and greys, mostly borrowed from code and the
 * terminal, that could turn up elsewhere on the site too */
const flourishes = [
  { id: "shell", name: "Shell", note: "The command that got you here, in the code font, over the title; a block cursor blinks after the title." },
  { id: "markdown", name: "Markdown source", note: "The title's # and the intro's > showing in blue, as if the page were still its markdown." },
  { id: "jsx", name: "Component", note: "The title as a component tag, its angle brackets and slash in blue." },
  { id: "corners", name: "Viewfinder", note: "Blue corner marks framing the heading, like crop marks or a camera's frame." },
  { id: "grid", name: "Blueprint", note: "A faint dot grid behind the heading, fading out to the right and below." },
  { id: "ruler", name: "Ruler", note: "The closing rule as a ruler, ticked every 8px with a longer tick every 64px." },
  { id: "tab", name: "File tab", note: "The heading in a box with a file tab on it, like the code blocks' file names." },
  { id: "echo", name: "Outline echo", note: "A huge outlined copy of the title behind it, cut off by the edge of the page." },
  { id: "window", name: "Window", note: "The heading inside a window, with a title bar holding the menu dots and the page's address." },
  { id: "status", name: "Status line", note: "A status line under the heading, like an editor's: a blue mode block, the file, and its kind." },
  { id: "gutter", name: "Line numbers", note: "A gutter of line numbers down the left of the heading, as in a code block." },
] as const;

/** Particles, after the particle simulations used as thumbnails round the site: fields of dots in the one blue, still
 * (drawn once, seeded, so the same each load) or live (a canvas) */
const particles = [
  { id: "dots-radial", name: "Dot grid, radial", note: "The blueprint's grid, fading out in a circle from the top right instead of across." },
  { id: "halftone", name: "Halftone", note: "A grid of dots growing from nothing to large across the heading, as print shades a gradient." },
  { id: "cloud", name: "Cloud", note: "A cloud of particles at the right, thick in the middle and thinning out towards the title." },
  { id: "flow", name: "Flow field", note: "Particles traced along a flow field, each leaving a trail that fades in behind it." },
  { id: "spiral", name: "Galaxy", note: "Three arms of particles winding out from a bright core, seen at an angle." },
  { id: "constellation", name: "Constellation", note: "Scattered points, with a faint line between any two that are close." },
  { id: "stars", name: "Starfield", note: "Stars of a few sizes across the heading, about a third of them twinkling." },
  { id: "trail", name: "Title trail", note: "Particles streaming off the end of the title, spreading and fading as they go." },
  { id: "dissolve", name: "Dissolving rule", note: "The closing rule solid at the left, then breaking up into particles drifting apart." },
  { id: "drift", name: "Drift (live)", note: "Particles carried slowly along a flow field, fading in and out." },
  { id: "repel", name: "Repel (live)", note: "A dot grid that parts round the pointer and settles back when it leaves. Move the mouse over it." },
] as const;

type Design =
  | (typeof options)[number]["id"]
  | (typeof flourishes)[number]["id"]
  | (typeof particles)[number]["id"];

/** The dissolving rule, liked: versions of it under the real heading. `seeded` takes each page's own seed from its
 * address, so Posts and Projects break up differently */
const rules: { id: string; name: string; note: string; seeded?: boolean; props: DissolveProps }[] = [
  { id: "as-is", name: "As it is", note: "Blue throughout, breaking up a quarter of the way along.", props: {} },
  { id: "grey", name: "Grey line, blue particles", note: "The solid part the grey of today's rule, the particles still blue.", props: { solid: "grey" } },
  { id: "late", name: "Late and subtle", note: "Grey, solid for most of the way, breaking up only over the last third, and not straying far.", props: { solid: "grey", start: 0.65, spread: 5 } },
  { id: "center", name: "From the middle", note: "Solid in the middle, breaking up towards both ends.", props: { solid: "grey", from: "center", start: 0.35 } },
  { id: "fine", name: "Fine and dense", note: "Twice the particles at about half the size, so it reads more like dust.", props: { solid: "grey", density: 2.2, size: 0.6 } },
  { id: "scatter", name: "Wide scatter", note: "The particles stray much further from the line as it goes.", props: { solid: "grey", spread: 22, start: 0.35 } },
  { id: "seeded", name: "Each page its own", note: "As the grey version, but seeded from the page's address, so each page's breakup is its own and the same every visit.", seeded: true, props: { solid: "grey" } },
];

/** Particle text: the title drawn big, with the particles inside its letters */
const texts: { id: TextMode | "halftone-text"; name: string; note: string }[] = [
  { id: "halftone-text", name: "Halftone letters", note: "Plain CSS: the title filled with a fine dot pattern instead of a flat colour. No script." },
  { id: "matrix", name: "Dot matrix", note: "A dot on every fourth pixel the letters cover, still." },
  { id: "settle", name: "Settle (live)", note: "The dots fly in from all over and settle into the letters as it scrolls into view. Click it to see it again." },
  { id: "repel", name: "Repel (live)", note: "The letters' dots part round the pointer and settle back. More ways for the pointer to move them in the next group." },
  { id: "flow", name: "Flow (live)", note: "Particles stream along a flow field, kept inside the letters, over a faint fill of them." },
];

/** Repel, liked, on the dot matrix: other ways for the pointer to move the dots */
const effects: { id: RepelEffect; name: string; note: string }[] = [
  { id: "push", name: "Push", note: "As the repel above: the dots move straight out of a circle round the pointer, no bounce." },
  { id: "spring", name: "Spring", note: "Knocked away and wobbling back past home a few times, like jelly." },
  { id: "swirl", name: "Swirl", note: "Turned round the pointer like a whirlpool, then unwinding home." },
  { id: "blow", name: "Blow", note: "Blown off like dust, scattering a little at random, and drifting slowly back." },
  { id: "attract", name: "Attract", note: "Drawn in towards the pointer instead, gathering round it." },
  { id: "ripple", name: "Ripple", note: "Rings spread out from the pointer as it moves, each dot bobbing as a ring passes." },
  { id: "lens", name: "Lens", note: "Nothing moves: the dots under the pointer swell, as through a magnifying glass." },
];

/** Attract, liked, but steadier: each dot's place follows from where it lives and where the pointer is, with no
 * momentum, so nothing bounces or swarms */
const steadies: { id: RepelEffect; name: string; note: string }[] = [
  { id: "attract", name: "Attract, as above", note: "For comparison: pulled by a force, so the dots overshoot and swarm round the pointer." },
  { id: "steady-gentle", name: "Gentle", note: "A short pull, strongest right by the pointer. The dots lean in and stay." },
  { id: "steady-well", name: "Gravity well", note: "A deeper, wider pull, strongest midway out, so the dots crowd in round the pointer without reaching it." },
  { id: "steady-halo", name: "Halo", note: "The dots near the pointer gather onto a ring round it, leaving a clear hole in the middle." },
  { id: "steady-lean", name: "Lean", note: "A slight pull from far off: the whole word leans a little towards the pointer." },
  { id: "steady-lag", name: "Lag", note: "As gentle, but slow to follow, so the pull trails behind the pointer as it moves." },
  { id: "steady-shrink", name: "Well, shrinking", note: "The gravity well, with the gathered dots shrinking, so the crowd stays fine rather than a blob." },
  { id: "steady-swell", name: "Well, swelling", note: "The gravity well, with the gathered dots swelling: a bright spot under the pointer." },
];

/** The dotted title as the site has it, Push and all, with its dot grid made other ways */
const grids: { id: string; name: string; note: string; grid: DotGrid }[] = [
  { id: "now", name: "Plain", note: "The first on the site: a 4px square grid, a dot in each cell the letters cover at least half of.", grid: {} },
  { id: "point", name: "Corner pixel", note: "The first version: each cell judged by the one pixel at its corner, so the dots follow the letters more loosely.", grid: { sample: "point" } },
  { id: "edges", name: "Soft edges", note: "Cells the letters only partly cover get smaller dots, so the edges taper like anti-aliasing.", grid: { threshold: 0.12, sizeByCover: true } },
  { id: "honeycomb", name: "Honeycomb", note: "Every other row shifted half a step, so the dots pack like a honeycomb and curves step less.", grid: { stagger: true } },
  { id: "honeycomb-edges", name: "Honeycomb, soft edges", note: "The two together.", grid: { stagger: true, threshold: 0.12, sizeByCover: true } },
  { id: "jitter", name: "Hand-placed", note: "Each dot nudged off the grid a little at random, as if placed by hand.", grid: { jitter: 0.12 } },
  { id: "jitter-edges", name: "Hand-placed, soft edges", note: "Nudged dots with tapered edges.", grid: { jitter: 0.12, threshold: 0.12, sizeByCover: true } },
  { id: "coarse", name: "Coarser", note: "5px apart and a little bigger: fewer dots, more like a stadium board.", grid: { gap: 5, dot: 0.36 } },
  { id: "fine", name: "Finer", note: "3px apart: more dots, closer to the letters.", grid: { gap: 3 } },
  { id: "airy", name: "Smaller dots", note: "The 4px grid with smaller dots, so there's more dark between them.", grid: { dot: 0.25 } },
  { id: "bold", name: "Bigger dots", note: "The 4px grid with bigger dots, nearly touching.", grid: { dot: 0.42 } },
];

/** Soft edges, liked, made brighter in different ways */
const soft: DotGrid = { threshold: 0.12, sizeByCover: true };
const bright: { id: string; name: string; note: string; grid: DotGrid }[] = [
  { id: "soft", name: "Soft edges", note: "As above, for comparison: the link blue at 90%.", grid: soft },
  { id: "opaque", name: "Full strength (chosen)", note: "The dots fully opaque, nothing of the page showing through. On the site until the blocky letters.", grid: { ...soft, alpha: 1 } },
  { id: "light", name: "Lighter blue", note: "The blue mixed a quarter of the way to white.", grid: { ...soft, alpha: 1, tint: 0.25 } },
  { id: "lighter", name: "Lighter still", note: "The blue mixed almost half way to white: pale, nearly ice.", grid: { ...soft, alpha: 1, tint: 0.45 } },
  { id: "glow", name: "Glow", note: "The link blue with a soft glow round the dots, as if they were lit.", grid: { ...soft, alpha: 1, glow: 3 } },
  { id: "glow-wide", name: "Wide glow", note: "A wider, softer glow, the letters haloed.", grid: { ...soft, alpha: 1, glow: 8 } },
  { id: "light-glow", name: "Lighter, with glow", note: "A quarter towards white, and the soft glow.", grid: { ...soft, alpha: 1, tint: 0.25, glow: 3 } },
];

/** The particle designs drawn as a field behind the text, and which field */
const fields: Partial<Record<Design, FieldKind>> = {
  halftone: "halftone",
  cloud: "cloud",
  flow: "flow",
  spiral: "spiral",
  constellation: "constellation",
  stars: "stars",
};

/** A number from a string, for seeding a rule from a page's address */
function seedOf(text: string) {
  let hash = 2166136261;
  for (const char of text) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return hash >>> 0;
}

/** Page heading designs: a test page. */
export default async function PageHeaderDesignsPage() {
  const rows = await Promise.all(["/posts", "/projects"].map((path) => getContentByPath(path).catch(() => null)));
  const samples: Sample[] = rows.map((row, index) => {
    const item = row && "item" in row ? row.item : null;
    const path = index === 0 ? "/posts" : "/projects";
    return {
      path,
      title: item?.title ?? (index === 0 ? "Posts" : "Projects"),
      intro: item?.intro ?? item?.description ?? "",
    };
  });

  return (
    <PageLayout siteFrame hideToc hideRelated>
      <PageHeader
        title="Page heading designs"
        meta={false}
        intro="Ways to make the title and intro at the top of each site page less plain."
      />
      <Callout kind="note" title="TL;DR">
        <Paragraph>
          A design test for the title and intro at the top of each page, which looked plain. Below are the styles I
          tried, from new fonts and sizes to particle effects, since particle simulations are already the site's
          thumbnails. Two won: every page now closes its heading with the dissolving rule, and the main sections
          (Posts, Projects, Notes, Gems, Games, About) draw their title big in dots. Those dots had soft edges at first,
          and are now in a blocky pixel font instead. The Push effect won here too, but on every heading it was too much, so now only my portrait has
          it.
        </Paragraph>
      </Callout>
      <Paragraph>
        Each design is shown twice, with the real titles and intros of Posts and Projects, at the width a site page has.
        The first is the heading as it is now, to compare against.
      </Paragraph>

      <section className={styles.option}>
        <H3 className={styles.optionName}>Now</H3>
        <Muted>The title, the intro, and a grey rule.</Muted>
        {samples.map((sample) => (
          <div key={sample.path} className={styles.stage}>
            <ArticleHeader title={sample.title} intro={sample.intro} />
          </div>
        ))}
      </section>

      <H2 className={styles.groupName}>Type and size</H2>
      {options.map((option) => (
        <Option key={option.id} id={option.id} name={option.name} note={option.note} samples={samples} />
      ))}

      <H2 className={styles.groupName}>Flourishes</H2>
      <Paragraph>
        Still one colour: each of these adds a mark rather than a new face or size, and most could carry on elsewhere on
        the site, round code blocks, cards or section headings.
      </Paragraph>
      {flourishes.map((option) => (
        <Option key={option.id} id={option.id} name={option.name} note={option.note} samples={samples} />
      ))}

      <H2 className={styles.groupName}>Particles</H2>
      <Paragraph>
        After the particle simulations used as thumbnails round the site. All in the link blue, only the dots'
        opacity and size varying. The still ones are drawn once from a fixed seed; the last two are live.
      </Paragraph>
      {particles.map((option) => (
        <Option key={option.id} id={option.id} name={option.name} note={option.note} samples={samples} />
      ))}

      <H2 className={styles.groupName}>Dissolving rule</H2>
      <Paragraph>
        The rule under the heading, liked: versions of it under the heading as it is now, the grey rule taken out.
      </Paragraph>
      {rules.map((rule) => (
        <section key={rule.id} className={styles.option}>
          <H3 className={styles.optionName}>{rule.name}</H3>
          <Muted>{rule.note}</Muted>
          {samples.map((sample) => (
            <div key={sample.path} className={styles.stage}>
              <ArticleHeader title={sample.title} intro={sample.intro} separator={false} />
              <DissolveRule {...rule.props} seed={rule.seeded ? seedOf(sample.path) : undefined} />
            </div>
          ))}
        </section>
      ))}

      <H2 className={styles.groupName}>Particle text</H2>
      <Paragraph>
        The title drawn big, with the particles living inside its letters. The real title is still there for screen
        readers; the drawing is only decoration.
      </Paragraph>
      {texts.map((option) => (
        <section key={option.id} className={styles.option}>
          <H3 className={styles.optionName}>{option.name}</H3>
          <Muted>{option.note}</Muted>
          {samples.map((sample) => (
            <header key={sample.path} className={styles.stage}>
              {option.id === "halftone-text" ? (
                <Title className={styles.halftoneTitle}>{sample.title}</Title>
              ) : (
                <>
                  <Title className={styles.srOnly}>{sample.title}</Title>
                  <ParticleText text={sample.title} mode={option.id} />
                </>
              )}
              {sample.intro && <Lead className={styles.intro}>{sample.intro}</Lead>}
            </header>
          ))}
        </section>
      ))}

      <H2 className={styles.groupName}>Dot grid</H2>
      <Paragraph>
        The dotted title as the main sections have it, Push and all, with its dots laid out other ways. The first is
        the plain grid it started with; soft edges won, made brighter in the next group.
      </Paragraph>
      {grids.map((option) => (
        <section key={option.id} className={styles.option}>
          <H3 className={styles.optionName}>{option.name}</H3>
          <Muted>{option.note}</Muted>
          {samples.map((sample) => (
            <header key={sample.path} className={styles.stage}>
              <Title className={styles.dottedTitle}>
                <span className={styles.srOnly}>{sample.title}</span>
                <ParticleTitle text={sample.title} grid={option.grid} push />
              </Title>
            </header>
          ))}
        </section>
      ))}

      <H2 className={styles.groupName}>Brighter soft edges</H2>
      <Paragraph>Soft edges, liked, made brighter: by opacity, by lightening the blue, and by a glow.</Paragraph>
      {bright.map((option) => (
        <section key={option.id} className={styles.option}>
          <H3 className={styles.optionName}>{option.name}</H3>
          <Muted>{option.note}</Muted>
          {samples.map((sample) => (
            <header key={sample.path} className={styles.stage}>
              <Title className={styles.dottedTitle}>
                <span className={styles.srOnly}>{sample.title}</span>
                <ParticleTitle text={sample.title} grid={option.grid} push />
              </Title>
            </header>
          ))}
        </section>
      ))}

      <H2 className={styles.groupName}>Steady attract</H2>
      <Paragraph>
        Attract, liked, but steady: each dot's place follows from where it lives and where the pointer is, eased to
        with no momentum, so the dots hold still under the pointer instead of swarming. Run the mouse across the
        letters.
      </Paragraph>
      {steadies.map((option) => (
        <section key={option.id} className={styles.option}>
          <H3 className={styles.optionName}>{option.name}</H3>
          <Muted>{option.note}</Muted>
          {samples.map((sample) => (
            <header key={sample.path} className={styles.stage}>
              <Title className={styles.srOnly}>{sample.title}</Title>
              <ParticleText text={sample.title} mode="repel" effect={option.id} />
              {sample.intro && <Lead className={styles.intro}>{sample.intro}</Lead>}
            </header>
          ))}
        </section>
      ))}

      <H2 className={styles.groupName}>Repel effects</H2>
      <Paragraph>
        Repel on the dot matrix, liked: other ways for the pointer to move the dots. Run the mouse across the letters.
      </Paragraph>
      {effects.map((option) => (
        <section key={option.id} className={styles.option}>
          <H3 className={styles.optionName}>{option.name}</H3>
          <Muted>{option.note}</Muted>
          {samples.map((sample) => (
            <header key={sample.path} className={styles.stage}>
              <Title className={styles.srOnly}>{sample.title}</Title>
              <ParticleText text={sample.title} mode="repel" effect={option.id} />
              {sample.intro && <Lead className={styles.intro}>{sample.intro}</Lead>}
            </header>
          ))}
        </section>
      ))}
    </PageLayout>
  );
}

/** One design: its name and what it is, then its heading for each sample page */
function Option({ id, name, note, samples }: { id: Design; name: string; note: string; samples: Sample[] }) {
  return (
    <section className={styles.option}>
      <H3 className={styles.optionName}>{name}</H3>
      <Muted>{note}</Muted>
      {samples.map((sample) => (
        <div key={sample.path} className={styles.stage}>
          <Heading design={id} sample={sample} />
        </div>
      ))}
    </section>
  );
}

/** One design's heading: the same title and intro, with the design's extras */
function Heading({ design, sample }: { design: Design; sample: Sample }) {
  const slug = sample.path.slice(1);
  const rule = ["eyebrow", "centered", "gradient", "mono", "shell", "jsx", "markdown"].includes(design);

  const title =
    design === "mono" ? (
      <>
        <span className={styles.mark} aria-hidden="true">
          ~/
        </span>
        {slug}
      </>
    ) : design === "markdown" ? (
      <>
        <span className={styles.mark} aria-hidden="true">
          #{" "}
        </span>
        {sample.title}
      </>
    ) : design === "jsx" ? (
      <>
        <span className={styles.mark} aria-hidden="true">
          &lt;
        </span>
        {sample.title}
        <span className={styles.mark} aria-hidden="true">
          {" "}/&gt;
        </span>
      </>
    ) : design === "shell" ? (
      <>
        {sample.title}
        <span className={styles.cursor} aria-hidden="true" />
      </>
    ) : design === "trail" ? (
      <>
        {sample.title}
        <TitleTrail />
      </>
    ) : (
      sample.title
    );

  const intro =
    design === "mono" ? (
      `// ${sample.intro}`
    ) : design === "markdown" ? (
      <>
        <span className={styles.mark} aria-hidden="true">
          &gt;{" "}
        </span>
        {sample.intro}
      </>
    ) : (
      sample.intro
    );

  const field = fields[design];
  const heading = (
    <header className={styles.header} data-design={design} data-field={field || design === "drift" || design === "repel" || undefined}>
      {field && <ParticleField kind={field} />}
      {(design === "drift" || design === "repel") && <ParticleCanvas kind={design} />}
      {design === "echo" && (
        <span className={styles.echo} aria-hidden="true">
          {sample.title}
        </span>
      )}
      {design === "eyebrow" && (
        <p className={styles.eyebrow}>
          <CapsLabel>jaygriff.com{sample.path}</CapsLabel>
        </p>
      )}
      {design === "shell" && (
        <p className={styles.command} aria-hidden="true">
          <span className={styles.mark}>$</span> cd ~/{slug}
        </p>
      )}
      {design === "tab" && (
        <span className={styles.tab} aria-hidden="true">
          {slug}.md
        </span>
      )}
      {design === "gutter" && (
        <span className={styles.gutter} aria-hidden="true">
          {[1, 2, 3, 4].map((n) => (
            <span key={n}>{n}</span>
          ))}
        </span>
      )}
      <div className={styles.text}>
        <Title className={styles.title}>{title}</Title>
        {sample.intro && <Lead className={styles.intro}>{intro}</Lead>}
      </div>
      {design === "corners" && (
        <>
          <span className={styles.cornerTop} aria-hidden="true" />
          <span className={styles.cornerBottom} aria-hidden="true" />
        </>
      )}
      {design === "status" && (
        <p className={styles.status} aria-hidden="true">
          <span className={styles.mode}>READ</span>
          <span>{slug}.md</span>
          <span className={styles.statusEnd}>markdown · utf-8</span>
        </p>
      )}
      {design === "ruler" && <div className={styles.ruler} />}
      {design === "dissolve" && <DissolveRule />}
      {rule && <div className={styles.rule} />}
    </header>
  );

  if (design !== "window") return heading;
  return (
    <div className={styles.window}>
      <div className={styles.titleBar} aria-hidden="true">
        <MenuDots className={styles.windowDots} />
        <span>jaygriff.com{sample.path}</span>
      </div>
      {heading}
    </div>
  );
}
