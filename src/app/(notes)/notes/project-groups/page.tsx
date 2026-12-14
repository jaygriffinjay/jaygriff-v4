// goatboat: 2a849d55-5236-472f-930e-015693d45132
import Image from "next/image";
import NextLink from "next/link";
import { Fragment } from "react";
import { DynamicIcon, type IconName } from "lucide-react/dynamic";
import { H2, Paragraph } from "@/components/typography";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { ProjectEntry } from "@/components/site/project-entry";
import { StageDot } from "@/components/site/project-stage";
import { listProjects, type Project } from "@/lib/goatboat";
import { visibleProjects } from "@/lib/page-meta";
import styles from "./page.module.css";
import { ProjectBrowser } from "./project-browser";
import { BigCard, KindGlyph, KindPicker, type Kind, type KindIcon } from "./project-types";

/** The groups, in order, and which projects go in each: set here for the test, since projects have no kind yet */
const GROUPS: { name: string; blurb: string; icon: KindIcon; slugs: string[] }[] = [
  { name: "CMS", blurb: "Where this site's content lives", icon: "cms", slugs: ["goatboat"] },
  {
    name: "Websites",
    blurb: "Sites of my own and for others",
    icon: "websites",
    slugs: ["jaygriff", "runeshift", "engineering-ethics-case-studies", "golf-ball-garage", "skim-milk-hybrid"],
  },
  {
    name: "Web apps",
    blurb: "Tools that run in the browser",
    icon: "web-apps",
    slugs: ["phosphene", "deep-dive", "food-math", "bythehour"],
  },
  {
    name: "Data and visualization",
    blurb: "Dashboards and analysis",
    icon: "data",
    slugs: ["pool", "strava-analyzer", "fitness-dash", "cpu-ladder"],
  },
  { name: "Browser extensions", blurb: "Small tools that live in Chrome", icon: "extensions", slugs: ["page-ruler", "locus"] },
  { name: "Desktop apps", blurb: "Apps for my own machine", icon: "desktop", slugs: ["postmaster", "statement-manager"] },
  { name: "Templates", blurb: "Starters for new projects", icon: "templates", slugs: ["templates"] },
  { name: "Gems and games", blurb: "Small programs that run right on the site", icon: "gems", slugs: ["gems"] },
];

type Group = { name: string; blurb: string; icon: KindIcon; projects: Project[] };

/** A project as a card: its picture, its name with its stage, its tagline, and how many subprojects it has */
function Card({ project, subs }: { project: Project; subs: number }) {
  return (
    <NextLink href={`/projects/${project.slug}`} className={styles.card}>
      <span className={styles.cardThumb}>
        {project.thumbnail && (
          <Image
            src={project.thumbnail.url}
            alt=""
            width={project.thumbnail.width ?? 1280}
            height={project.thumbnail.height ?? 720}
            sizes="20rem"
            className={styles.cardImage}
          />
        )}
      </span>
      <span className={styles.cardTitle}>
        {project.stage && <StageDot stage={project.stage} />}
        {project.title}
      </span>
      {project.tagline && <span className={styles.cardTagline}>{project.tagline}</span>}
      {subs > 0 && <span className={styles.cardSubs}>+ {subs} more inside</span>}
    </NextLink>
  );
}

/** A project as one line: its icon, its name, its tagline, its stage */
function IndexRow({ project }: { project: Project }) {
  return (
    <li>
      <NextLink href={`/projects/${project.slug}`} className={styles.indexRow}>
        <span className={styles.indexIcon}>
          {project.icon && <DynamicIcon name={project.icon as IconName} aria-hidden="true" />}
        </span>
        <span className={styles.indexTitle}>{project.title}</span>
        {project.tagline && <span className={styles.indexTagline}>{project.tagline}</span>}
        {project.stage && <StageDot stage={project.stage} className={styles.indexStage} />}
      </NextLink>
    </li>
  );
}

type Look = "branch" | "box" | "strip";

/** The ways to show a project with subprojects, after option A, which shows them as cards of their own */
const HIERARCHIES: { look: Look; name: string; note: string }[] = [
  {
    look: "branch",
    name: "A1. Subprojects on a branch",
    note: "A project with subprojects takes the whole row: its card, then its subprojects as a list joined to it by a tree line, beside it on a wide screen and hanging under it, indented, on a phone.",
  },
  {
    look: "box",
    name: "A2. Subprojects in a family box",
    note: "The project and its subprojects share one panel across the row: the project's big card, its subprojects as smaller cards beside it (under it on a phone).",
  },
  {
    look: "strip",
    name: "A3. Subprojects on the card",
    note: "The project's card carries its subprojects along its bottom: a small picture and name for each, each its own link. The card keeps its place in the grid.",
  },
];

/** A project's picture as a link, at whatever size its box gives it */
function Thumb({ project, sizes, className }: { project: Project; sizes: string; className: string }) {
  return (
    <span className={className}>
      {project.thumbnail && (
        <Image
          src={project.thumbnail.url}
          alt=""
          width={project.thumbnail.width ?? 1280}
          height={project.thumbnail.height ?? 720}
          sizes={sizes}
          className={styles.fill}
        />
      )}
    </span>
  );
}

/** A subproject as a line: its small picture, then its name with its stage over its tagline */
function SubRow({ project }: { project: Project }) {
  return (
    <li className={styles.subItem}>
      <NextLink href={`/projects/${project.slug}`} className={styles.subRow}>
        <Thumb project={project} sizes="8rem" className={styles.subThumb} />
        <span className={styles.subText}>
          <span className={styles.subTitle}>
            {project.stage && <StageDot stage={project.stage} />}
            {project.title}
          </span>
          {project.tagline && <span className={styles.subTagline}>{project.tagline}</span>}
        </span>
      </NextLink>
    </li>
  );
}

/** A project with its subprojects, in one of the three looks */
function Family({ look, parent, subs }: { look: Look; parent: Project; subs: Project[] }) {
  if (look === "branch") {
    return (
      <div className={styles.branchFamily}>
        <BigCard project={{ ...parent, subs: 0 }} />
        <ul className={styles.branch}>
          {subs.map((sub) => (
            <SubRow key={sub.id} project={sub} />
          ))}
        </ul>
      </div>
    );
  }
  if (look === "box") {
    return (
      <div className={styles.boxFamily}>
        <BigCard project={{ ...parent, subs: 0 }} />
        <div className={styles.boxSubs}>
          {subs.map((sub) => (
            <Card key={sub.id} project={sub} subs={0} />
          ))}
        </div>
      </div>
    );
  }
  // strip: the card is no single link, since its subprojects are links of their own; its picture and name link to it
  return (
    <div className={styles.stripCard}>
      <NextLink href={`/projects/${parent.slug}`} className={styles.stripMain}>
        <Thumb project={parent} sizes="(min-width: 56rem) 30rem, 100vw" className={styles.stripThumb} />
        <span className={styles.stripTitle}>
          {parent.stage && <StageDot stage={parent.stage} />}
          {parent.title}
        </span>
        {parent.tagline && <span className={styles.stripTagline}>{parent.tagline}</span>}
      </NextLink>
      <ul className={styles.strip}>
        {subs.map((sub) => (
          <li key={sub.id}>
            <NextLink href={`/projects/${sub.slug}`} className={styles.stripSub}>
              <Thumb project={sub} sizes="8rem" className={styles.stripSubThumb} />
              <span className={styles.stripSubName}>{sub.title}</span>
            </NextLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A group's heading: its name, how many, and what's in it */
function GroupHead({ group, as = "h3" }: { group: Group; as?: "h3" | "h4" }) {
  const Tag = as;
  return (
    <div className={styles.groupHead}>
      <Tag className={styles.groupName}>
        {group.name} <span className={styles.groupCount}>{group.projects.length}</span>
      </Tag>
      <span className={styles.groupBlurb}>{group.blurb}</span>
    </div>
  );
}

/** Project groups: a test page of ways to lay out /projects by kind of project. */
export default async function ProjectGroupsPage() {
  const shown = visibleProjects(await listProjects().catch(() => []));
  const bySlug = new Map(shown.map((p) => [p.slug, p]));
  const subsOf = (p: Project) => shown.filter((s) => s.parentId === p.id);
  const groups: Group[] = GROUPS.map((g) => ({
    ...g,
    projects: g.slugs.map((s) => bySlug.get(s)).filter((p): p is Project => !!p),
  })).filter((g) => g.projects.length);
  // Anything not placed above, apart from subprojects and the notes catch-all, so nothing goes missing
  const placed = new Set(GROUPS.flatMap((g) => g.slugs));
  const others = shown.filter((p) => !p.parentId && !placed.has(p.slug) && p.slug !== "unfiled");
  if (others.length) groups.push({ name: "Other", blurb: "Not in a group yet", icon: "other", projects: others });
  const active = shown.filter((p) => !p.parentId && p.stage === "active" && p.slug !== "unfiled");
  // The same groups for the client parts, each project with its count of subprojects
  const kinds: Kind[] = groups.map((g) => ({
    ...g,
    projects: g.projects.map((p) => ({ ...p, subs: subsOf(p).length })),
  }));

  return (
    <PageLayout hideRelated>
      <PageHeader />
      <Paragraph>
        Ways to lay out /projects by kind of project, with the real projects. The groups are set on this page for now
        (projects don't have a kind in goatboat yet), so tell me if anything is in the wrong one. Subprojects (the old
        versions of this site, the templates) sit inside their parent here, as they do now.
      </Paragraph>

      <H2>Chosen: A3, smaller, opening a lightbox</H2>
      <Paragraph className={styles.note}>
        A3 made smaller: three cards across on a wide page, smaller headings, tighter cards. A card or a subproject
        opens the lightbox on it: its picture, what it is, its links and its family, with the projects either side a
        step away (the arrow keys work too). A drawer on a phone.
      </Paragraph>
      <ProjectBrowser
        kinds={groups.map((g) => ({
          name: g.name,
          icon: g.icon,
          families: g.projects.map((p) => ({ project: p, children: subsOf(p) })),
        }))}
      />

      <H2>A. Big headings, then cards</H2>
      <Paragraph className={styles.note}>
        Each kind opens like a chapter: a big name with its icon, over a rule that fades out; then its projects and
        their subprojects as big cards, two across.
      </Paragraph>
      {kinds.map((kind) => (
        <section key={kind.name} className={styles.chapter}>
          <header className={styles.chapterHead}>
            <span className={styles.chapterIcon}>
              <KindGlyph icon={kind.icon} />
            </span>
            <h3 className={styles.chapterName}>{kind.name}</h3>
          </header>
          {/* each project, then its subprojects as cards of their own (the old versions of this site, each template) */}
          <div className={styles.chapterGrid}>
            {kind.projects.flatMap((p) => [
              <BigCard key={p.id} project={{ ...p, subs: 0 }} />,
              ...subsOf(p).map((sub) => <BigCard key={sub.id} project={{ ...sub, subs: 0 }} />),
            ])}
          </div>
        </section>
      ))}

      {HIERARCHIES.map(({ look, name, note }) => (
        <Fragment key={look}>
          <H2>{name}</H2>
          <Paragraph className={styles.note}>{note}</Paragraph>
          {kinds.map((kind) => (
            <section key={kind.name} className={styles.chapter}>
              <header className={styles.chapterHead}>
                <span className={styles.chapterIcon}>
                  <KindGlyph icon={kind.icon} />
                </span>
                <h3 className={styles.chapterName}>{kind.name}</h3>
              </header>
              <div className={styles.chapterGrid}>
                {kind.projects.map((p) => {
                  const subs = subsOf(p);
                  if (!subs.length) return <BigCard key={p.id} project={{ ...p, subs: 0 }} />;
                  return <Family key={p.id} look={look} parent={p} subs={subs} />;
                })}
              </div>
            </section>
          ))}
        </Fragment>
      ))}

      <H2>B. A picker of kinds, as chips</H2>
      <Paragraph className={styles.note}>
        Every kind at the top as a chip with its icon and count, like a tag cloud. Pick one and its projects show below
        as big cards. The whole range of what I make is one line; the pictures are for the kind you choose.
      </Paragraph>
      <KindPicker kinds={kinds} look="chips" />

      <H2>C. A picker of kinds, as tiles</H2>
      <Paragraph className={styles.note}>
        The same, with each kind a tile: a collage of its projects' pictures under its name. The kinds look like what's
        in them before you pick one.
      </Paragraph>
      <KindPicker kinds={kinds} look="tiles" />

      <H2>1. Today's list, grouped</H2>
      <Paragraph className={styles.note}>
        The smallest change: the list /projects has now, with a heading before each kind.
      </Paragraph>
      {groups.map((group) => (
        <Fragment key={group.name}>
          <GroupHead group={group} />
          <ul className={styles.list}>
            {group.projects.map((p) => (
              <ProjectEntry key={p.id} project={p} subprojects={subsOf(p)} />
            ))}
          </ul>
        </Fragment>
      ))}

      <H2>2. Card grid</H2>
      <Paragraph className={styles.note}>
        Each kind a grid of cards, as many across as fit: the pictures carry it, and a glance shows how much is in each
        kind.
      </Paragraph>
      {groups.map((group) => (
        <section key={group.name} className={styles.group}>
          <GroupHead group={group} />
          <div className={styles.grid}>
            {group.projects.map((p) => (
              <Card key={p.id} project={p} subs={subsOf(p).length} />
            ))}
          </div>
        </section>
      ))}

      <H2>3. Shelves</H2>
      <Paragraph className={styles.note}>
        Each kind one row that scrolls sideways, like a store's shelves. Short to scan top to bottom however many
        projects a kind has, at the cost of hiding some off the edge.
      </Paragraph>
      {groups.map((group) => (
        <section key={group.name} className={styles.group}>
          <GroupHead group={group} />
          <div className={styles.shelf}>
            {group.projects.map((p) => (
              <Card key={p.id} project={p} subs={subsOf(p).length} />
            ))}
          </div>
        </section>
      ))}

      <H2>4. Index</H2>
      <Paragraph className={styles.note}>
        No pictures: every kind in a column of one-line entries, two columns side by side on a wide screen. Everything
        on one screen, like a table of contents.
      </Paragraph>
      <div className={styles.index}>
        {groups.map((group) => (
          <section key={group.name} className={styles.indexGroup}>
            <GroupHead group={group} as="h4" />
            <ul className={styles.indexList}>
              {group.projects.map((p) => (
                <IndexRow key={p.id} project={p} />
              ))}
            </ul>
          </section>
        ))}
      </div>

      <H2>5. Now, then everything</H2>
      <Paragraph className={styles.note}>
        What I'm working on now as big cards first, then every project by kind as the index. Answers "what's he up
        to" before "what has he made".
      </Paragraph>
      <section className={styles.group}>
        <div className={styles.groupHead}>
          <h3 className={styles.groupName}>
            Now <span className={styles.groupCount}>{active.length}</span>
          </h3>
          <span className={styles.groupBlurb}>Being worked on</span>
        </div>
        <div className={styles.featured}>
          {active.map((p) => (
            <Card key={p.id} project={p} subs={subsOf(p).length} />
          ))}
        </div>
      </section>
      <div className={styles.index}>
        {groups.map((group) => (
          <section key={group.name} className={styles.indexGroup}>
            <GroupHead group={group} as="h4" />
            <ul className={styles.indexList}>
              {group.projects.map((p) => (
                <IndexRow key={p.id} project={p} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </PageLayout>
  );
}
