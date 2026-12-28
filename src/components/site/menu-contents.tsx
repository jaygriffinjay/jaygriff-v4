"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import NextLink from "next/link";
import { Text } from "@/components/typography";
import type { Loaded } from "@/hooks/use-menu-data";
import { useShownPart } from "@/hooks/use-shown-part";
import type { NotesNav } from "@/lib/goatboat";
import type { MenuCard, MenuColors, MenuProject } from "@/lib/menu";
import { Artifact } from "./artifact";
import { DotIcon, type DotIconName } from "./dot-icon";
import styles from "./menu-contents.module.css";

/** Without its data, a section has only its links: a block holds the place while it loads, and nothing if it failed */
type Props = { data: Loaded };

// ─── parts ─────────────────────────────────────────────────────

/** The way on to everything in a section: links at its end, at the right */
function SeeAll({ links }: { links: { label: string; href: string }[] }) {
  return (
    <div className={styles.seeAll}>
      {links.map(({ label, href }) => (
        <NextLink key={href} href={href} className={styles.seeAllLink}>
          {label}
          <DotIcon name="chevron" />
        </NextLink>
      ))}
    </div>
  );
}

/** Holds a section's height while its data loads */
function Waiting({ kind }: { kind: "tall" | "wide" | "projects" | "threeProjects" | "boxes" | "fewBoxes" | "line" }) {
  return <div className={styles.waiting} data-kind={kind} aria-hidden="true" />;
}

/** A card's sampled colours, for the module */
const colorProps = (colors: MenuColors | null) =>
  colors
    ? ({
        "--card-top": colors.top,
        "--card-bottom": colors.bottom,
        "--card-accent": colors.accent,
      } as React.CSSProperties)
    : undefined;

/** Links as dotted boxes, two by two, each with an icon */
function IconBoxes({ links }: { links: { label: string; href: string; icon: DotIconName }[] }) {
  return (
    <ul className={styles.iconBoxes}>
      {links.map(({ label, href, icon }) => {
        const inside = (
          <>
            <span className={styles.boxIcon}>
              <DotIcon name={icon} />
            </span>
            <Text className={styles.iconBoxName}>{label}</Text>
          </>
        );
        return (
          <li key={href}>
            {href.startsWith("/") ? (
              <NextLink href={href} className={styles.box}>
                {inside}
              </NextLink>
            ) : (
              <a
                href={href}
                className={styles.box}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer me"
              >
                {inside}
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}

// ─── the carousel ──────────────────────────────────────────────

/** `tall`: a square cut from the middle of the picture, over the name, two and a bit to a phone. `wide`: the whole
 * picture over the name, in dots, and what it is, one and a bit to a phone */
type CardShape = "tall" | "wide";

/** A card's look: its picture fading into its colours, then its words */
function CardFace({ card, shape }: { card: MenuCard; shape: CardShape }) {
  return (
    <div className={styles.card} data-shape={shape} style={colorProps(card.colors)}>
      <span className={styles.cardPicture}>
        {card.picture && (
          <Image
            src={card.picture}
            alt=""
            fill
            // the tall card shows the middle of a picture drawn 16:9 at its own height
            sizes={shape === "tall" ? "280px" : "240px"}
            unoptimized={card.picture.endsWith(".svg")}
            className={styles.image}
          />
        )}
      </span>
      <span className={styles.cardText}>
        <Text className={styles.cardTitle}>{card.title}</Text>
        {shape === "wide" && <Text className={styles.cardDetail}>{card.description}</Text>}
      </span>
    </div>
  );
}

// Between the cards, in px, as in the module (.track)
const GAP = 18;

/** Cards in a line: a finger swipes them, a mouse has arrows, each only there while there's more that way. A card opens
 * its game or gem fullscreen over the menu; minimizing it comes back to the menu as it was */
function Carousel({ label, cards, shape }: { label: string; cards: MenuCard[]; shape: CardShape }) {
  const pathname = usePathname();
  const list = useRef<HTMLUListElement>(null);
  const [more, setMore] = useState({ back: false, on: false });

  function look() {
    const el = list.current;
    if (!el) return;
    setMore({ back: el.scrollLeft > 4, on: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }

  // Whether there's more to see depends on the width too, and on the cards: the one you're on can be there before the rest
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const observer = new ResizeObserver(look);
    observer.observe(el);
    return () => observer.disconnect();
  }, [cards.length]);

  // By as many whole cards as fit; the snapping settles it on one's edge
  function step(way: 1 | -1) {
    const el = list.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const width = card.offsetWidth + GAP;
    el.scrollBy({
      left: way * Math.max(1, Math.floor(el.clientWidth / width)) * width,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }

  return (
    <div className={styles.carousel} data-shape={shape}>
      <ul ref={list} className={styles.track} onScroll={look} aria-label={label}>
        {cards.map((card) => (
          <li
            key={card.path}
            className={styles.slide}
            data-shape={shape}
            aria-current={card.path === pathname ? "page" : undefined}
          >
            {card.html ? (
              <Artifact
                src={card.html}
                title={card.title}
                description={card.description}
                href={card.path === pathname ? undefined : card.path}
                poster={<CardFace card={card} shape={shape} />}
              />
            ) : (
              <NextLink href={card.path} className={styles.cardLink}>
                <CardFace card={card} shape={shape} />
              </NextLink>
            )}
          </li>
        ))}
      </ul>
      {more.back && (
        <button type="button" className={styles.arrow} data-way="back" aria-label="Back" onClick={() => step(-1)}>
          <DotIcon name="chevron" className={styles.arrowBack} />
        </button>
      )}
      {more.on && (
        <button type="button" className={styles.arrow} data-way="on" aria-label="More" onClick={() => step(1)}>
          <DotIcon name="chevron" />
        </button>
      )}
    </div>
  );
}

// ─── the sections ──────────────────────────────────────────────

/** The game or gem whose page you're on (mobile-menu.tsx), and the section it's in */
export type ArtifactHere = { card: MenuCard; section: "Games" | "Gems" };

/** A section's cards, the one whose page you're on first */
function withOwn(section: ArtifactHere["section"], artifact: ArtifactHere | null, listed: MenuCard[]) {
  if (artifact?.section !== section) return listed;
  return [artifact.card, ...listed.filter(({ path }) => path !== artifact.card.path)];
}

export function Games({ data, artifact }: Props & { artifact: ArtifactHere | null }) {
  const cards = withOwn("Games", artifact, data && data !== "failed" ? data.games : []);
  return (
    <>
      {cards.length > 0 && <Carousel label="Games" cards={cards} shape="tall" />}
      {data === null && cards.length === 0 && <Waiting kind="tall" />}
      <SeeAll links={[{ label: "All games", href: "/games" }]} />
    </>
  );
}

export function Gems({ data, artifact }: Props & { artifact: ArtifactHere | null }) {
  const cards = withOwn("Gems", artifact, data && data !== "failed" ? data.gems : []);
  return (
    <>
      {cards.length > 0 && <Carousel label="Gems" cards={cards} shape="wide" />}
      {data === null && cards.length === 0 && <Waiting kind="wide" />}
      <SeeAll links={[{ label: "All gems", href: "/gems" }]} />
    </>
  );
}

/** A project as a card on its side: its picture fading into its colours, then its name and tagline */
function ProjectCard({ project, current }: { project: MenuProject; current?: boolean }) {
  const { path, title, tagline, picture, colors } = project;
  return (
    <NextLink
      href={path}
      className={styles.project}
      style={colorProps(colors)}
      aria-current={current ? "page" : undefined}
    >
      <span className={styles.projectPicture}>
        {picture && (
          <Image
            src={picture}
            alt=""
            fill
            // drawn 16:9 at the strip's height, a little wider than its box
            sizes="160px"
            unoptimized={picture.endsWith(".svg")}
            className={styles.image}
          />
        )}
      </span>
      <span className={styles.projectText}>
        <Text className={styles.projectName}>{title}</Text>
        <Text className={styles.cardDetail}>{tagline}</Text>
      </span>
    </NextLink>
  );
}

/** Four projects: the one whose page you're on, if any (a subproject counts the same as any other), outlined; then active
 * ones */
export function Projects({ data, project }: Props & { project: MenuProject | null }) {
  const listed = data && data !== "failed" ? data.projects : [];
  const others = listed.filter(({ path }) => path !== project?.path).slice(0, project ? 3 : 4);
  return (
    <>
      {(project || others.length > 0) && (
        <ul className={styles.projects}>
          {project && (
            <li>
              <ProjectCard project={project} current />
            </li>
          )}
          {others.map((other) => (
            <li key={other.path}>
              <ProjectCard project={other} />
            </li>
          ))}
        </ul>
      )}
      {data === null && <Waiting kind={project ? "threeProjects" : "projects"} />}
      <SeeAll links={[{ label: "All projects", href: "/projects" }]} />
    </>
  );
}

export function Posts({ data }: Props) {
  return (
    <>
      {data === null && <Waiting kind="line" />}
      {data &&
        data !== "failed" &&
        (data.posts.length > 0 ? (
          <ul className={styles.posts}>
            {data.posts.map(({ path, title, date }) => (
              <li key={path}>
                <NextLink href={path} className={styles.post}>
                  <Text className={styles.name}>{title}</Text>
                  <Text className={styles.date}>{date}</Text>
                </NextLink>
              </li>
            ))}
          </ul>
        ) : (
          <Text className={styles.name}>My hand-written articles. None published yet.</Text>
        ))}
      <SeeAll links={[{ label: "All posts", href: "/posts" }]} />
    </>
  );
}

/** The note you're on, first in the Notes section (mobile-menu.tsx): its project's notes and their path, and what to
 * show, given how many notes the project has */
export type NoteHere = {
  nav: NotesNav;
  project: string | null;
  render: (count: number | null) => React.ReactNode;
};

/** The path of the project you're in, as it is in the menu's list, and how many notes it has, where the list doesn't
 * say. On a note in a subproject that's the subproject, as in the switcher (project-switcher.tsx) */
function useOwnProject(note?: NoteHere) {
  const pathname = usePathname();
  const part = useShownPart(note?.nav ?? null);
  if (!note?.project) return { path: null, total: null };
  if (part && pathname !== note.project) return { path: `/notes/${part}`, total: null };
  return { path: note.project, total: note.nav.sections.reduce((sum, { pages }) => sum + pages.length, 0) };
}

/** On a note, where you are; then the projects with the most notes, each going to its notes. An even number of them, so
 * no box is left alone on a line: six, or four under the one you're in */
export function Notes({ data, note }: Props & { note?: NoteHere }) {
  const { path: ownPath, total } = useOwnProject(note);
  const projects = data && data !== "failed" ? data.noteProjects : [];
  const own = projects.find(({ path }) => path === ownPath);
  const others = projects.filter((project) => project !== own).slice(0, note ? 4 : 6);
  return (
    <>
      {note?.render(data ? (own?.count ?? total) : null)}
      {data === null && <Waiting kind={note ? "fewBoxes" : "boxes"} />}
      {others.length > 0 && (
        <ul className={styles.noteProjects}>
          {others.map(({ path, title, count }) => (
            <li key={path}>
              <NextLink href={path} className={styles.box}>
                <DotIcon name="folder" />
                <Text className={styles.boxName}>{title}</Text>
                <Text className={styles.date}>{count}</Text>
              </NextLink>
            </li>
          ))}
        </ul>
      )}
      <SeeAll
        links={[
          { label: "All notes", href: "/notes" },
          { label: "Tags", href: "/tags" },
        ]}
      />
    </>
  );
}

/** Me and this site, then what I use and have done, then the site's code, a line each */
export function About() {
  return (
    <>
      <IconBoxes
        links={[
          { label: "About me", href: "/about", icon: "person" },
          // The project's page until the article about the site is published
          { label: "About this site", href: "/projects/jaygriff-v4", icon: "globe" },
          { label: "My stack", href: "/my-stack", icon: "laptop" },
          { label: "Resume", href: "/resume", icon: "resume" },
          { label: "Source", href: "/source", icon: "code" },
          { label: "License", href: "/license", icon: "copyright" },
        ]}
      />
      {/* where About me goes too, but ending the way every section does */}
      <SeeAll links={[{ label: "My about page", href: "/about" }]} />
    </>
  );
}

export function Contact() {
  return (
    <>
      <IconBoxes
        links={[
          { label: "Email", href: "mailto:jay@jaygriff.com", icon: "mail" },
          { label: "GitHub", href: "https://github.com/jaygriffinjay", icon: "github" },
          { label: "LinkedIn", href: "https://linkedin.com/in/jaygriffinjay", icon: "linkedin" },
        ]}
      />
      <SeeAll links={[{ label: "My contact page", href: "/contact" }]} />
    </>
  );
}
