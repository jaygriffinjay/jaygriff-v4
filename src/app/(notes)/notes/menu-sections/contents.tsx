"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import NextLink from "next/link";
import { DotIcon, type DotIconName } from "@/components/site/dot-icon";
import { StageDot } from "@/components/site/project-stage";
import { Text } from "@/components/typography";
import { PORTRAIT } from "@/lib/site-images";
import type { Card, MenuData } from "./data";
import styles from "./contents.module.css";

type Props = { data: MenuData };

// ─── parts ─────────────────────────────────────────────────────

/** A link of either kind: a page here, or another site in its own tab */
function AnyLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  return href.startsWith("/") ? (
    <NextLink href={href} className={className}>
      {children}
    </NextLink>
  ) : (
    <a href={href} className={className} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
      {children}
    </a>
  );
}

/** Plain links */
function Links({ links }: { links: { label: string; href: string }[] }) {
  return (
    <ul className={styles.links}>
      {links.map(({ label, href }) => (
        <li key={href}>
          <AnyLink href={href} className={styles.link}>
            {label}
            <DotIcon name={href.startsWith("http") ? "arrowUpRight" : "chevron"} />
          </AnyLink>
        </li>
      ))}
    </ul>
  );
}

function Picture({ src, sizes }: { src: string | null; sizes: string }) {
  return (
    <span className={styles.picture}>
      {src && <Image src={src} alt="" fill sizes={sizes} unoptimized={src.endsWith(".svg")} className={styles.image} />}
    </span>
  );
}

/** A picture over its name */
function PictureLink({ card, sizes }: { card: Card; sizes: string }) {
  return (
    <NextLink href={card.path} className={styles.pictureLink}>
      <Picture src={card.picture} sizes={sizes} />
      <Text className={styles.name}>{card.title}</Text>
    </NextLink>
  );
}

/** Titles with a date, one under another */
function TitleList({ cards }: { cards: Card[] }) {
  return (
    <ul className={styles.titles}>
      {cards.map((card) => (
        <li key={card.path}>
          <NextLink href={card.path} className={styles.titleLink}>
            <Text className={styles.name}>{card.title}</Text>
            <Text className={styles.detail}>{card.date}</Text>
          </NextLink>
        </li>
      ))}
    </ul>
  );
}

/** The way on to everything in a section: buttons on a dotted line that closes it off */
function SeeAll({ links }: { links: { label: string; href: string }[] }) {
  return (
    <div className={styles.seeAll}>
      {links.map(({ label, href }) => (
        <NextLink key={href} href={href} className={styles.seeAllButton}>
          {label}
          <DotIcon name="chevron" />
        </NextLink>
      ))}
    </div>
  );
}

// ─── the carousel ──────────────────────────────────────────────

/** `tall`: a square cut from the middle of the picture, over the name, two and a bit to a phone. `wide`: the whole
 * picture over the name and what it is, as the cards on /gems, one and a bit to a phone */
type CardShape = "tall" | "wide";

/** The words under the picture: the name in dots, in mono under a dotted line, or with the picture fading into them;
 * or the fade with the name in dots */
export type CardLook = "dots" | "mono" | "fade" | "fade dots";

/** A card's sampled colours, for the module */
const colorsOf = ({ colors }: Card) =>
  colors
    ? ({
        "--card-top": colors.top,
        "--card-bottom": colors.bottom,
        "--card-accent": colors.accent,
      } as React.CSSProperties)
    : undefined;

/** One card, as wide as its place */
function CardLink({ card, shape, look }: { card: Card; shape: CardShape; look: CardLook }) {
  return (
    <NextLink href={card.path} className={styles.card} data-look={look} style={colorsOf(card)}>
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
    </NextLink>
  );
}

/** Cards in a line: a finger swipes them, a mouse has arrows, each only there while there's more that way */
function Carousel({
  label,
  cards,
  shape,
  look: cardLook,
}: {
  label: string;
  cards: Card[];
  shape: CardShape;
  look: CardLook;
}) {
  const list = useRef<HTMLUListElement>(null);
  const [more, setMore] = useState({ back: false, on: true });

  function look() {
    const el = list.current;
    if (!el) return;
    setMore({ back: el.scrollLeft > 4, on: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }
  // By as many whole cards as fit; the snapping settles it on one's edge
  function step(way: 1 | -1) {
    const el = list.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const width = card.offsetWidth + 12;
    el.scrollBy({ left: way * Math.max(1, Math.floor(el.clientWidth / width)) * width, behavior: "smooth" });
  }

  return (
    <div className={styles.carousel} data-shape={shape}>
      <ul ref={list} className={styles.track} onScroll={look} aria-label={label}>
        {cards.map((card) => (
          <li key={card.path} className={styles.slide} data-shape={shape}>
            <CardLink card={card} shape={shape} look={cardLook} />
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

// ─── games and gems ────────────────────────────────────────────

const allGames = <SeeAll links={[{ label: "All games", href: "/games" }]} />;

export function GameCarousel({ data, look }: Props & { look: CardLook }) {
  return (
    <>
      <Carousel label="Games" cards={data.games} shape="tall" look={look} />
      {allGames}
    </>
  );
}

export function Gems({ data, look }: Props & { look: CardLook }) {
  return (
    <>
      <Carousel label="Gems" cards={data.gems} shape="wide" look={look} />
      <SeeAll links={[{ label: "All gems", href: "/gems" }]} />
    </>
  );
}

export function GameGrid({ data }: Props) {
  return (
    <>
      <ul className={styles.grid}>
        {data.games.slice(0, 4).map((game) => (
          <li key={game.path}>
            <PictureLink card={game} sizes="180px" />
          </li>
        ))}
      </ul>
      {allGames}
    </>
  );
}

export function GameSpotlight({ data }: Props) {
  const [shown, setShown] = useState(0);
  const game = data.games[shown];
  if (!game) return allGames;
  return (
    <>
      <PictureLink card={game} sizes="360px" />
      <div className={styles.actions}>
        <NextLink href={game.path} className={styles.action}>
          Play
        </NextLink>
        <button type="button" className={styles.action} onClick={() => setShown((shown + 1) % data.games.length)}>
          Another
        </button>
      </div>
      {allGames}
    </>
  );
}

// ─── projects ──────────────────────────────────────────────────

const projectLinks = <SeeAll links={[{ label: "All projects", href: "/projects" }]} />;

/** Strips: a card on its side, the picture fading into its colours. Swipe: Gems' cards in their carousel. Grid: those
 * cards two by two. Boxes: dotted boxes with the picture inside. Plain: a picture beside its words */
export const PROJECT_LOOKS = ["Strips", "Swipe", "Grid", "Boxes", "Plain"] as const;
export type ProjectLook = (typeof PROJECT_LOOKS)[number];

export function ProjectCards({ data, look }: Props & { look: ProjectLook }) {
  const cards = data.projects.map(
    ({ path, title, tagline, picture, colors }): Card => ({ path, title, description: tagline, date: null, picture, colors }),
  );
  return (
    <>
      {look === "Swipe" && <Carousel label="Projects" cards={cards} shape="wide" look="fade dots" />}
      {look === "Grid" && (
        <ul className={styles.cardGrid}>
          {cards.map((card) => (
            <li key={card.path} className={styles.slide} data-shape="grid">
              <CardLink card={card} shape="wide" look="fade dots" />
            </li>
          ))}
        </ul>
      )}
      {look === "Strips" && (
        <ul className={styles.strips}>
          {cards.map((card) => (
            <li key={card.path}>
              <NextLink href={card.path} className={styles.strip} style={colorsOf(card)}>
                <span className={styles.stripPicture}>
                  <Picture src={card.picture} sizes="160px" />
                </span>
                <span className={styles.stripText}>
                  <Text className={styles.stripName}>{card.title}</Text>
                  <Text className={styles.cardDetail}>{card.description}</Text>
                </span>
              </NextLink>
            </li>
          ))}
        </ul>
      )}
      {look === "Boxes" && (
        <ul className={styles.strips}>
          {cards.map((card) => (
            <li key={card.path}>
              <NextLink href={card.path} className={styles.projectBox}>
                <Picture src={card.picture} sizes="96px" />
                <span className={styles.projectText}>
                  <Text className={styles.projectBoxName}>{card.title}</Text>
                  <Text className={styles.cardDetail}>{card.description}</Text>
                </span>
                <DotIcon name="chevron" />
              </NextLink>
            </li>
          ))}
        </ul>
      )}
      {look === "Plain" && (
        <ul className={styles.projects}>
          {cards.map((card) => (
            <li key={card.path}>
              <NextLink href={card.path} className={styles.project}>
                <Picture src={card.picture} sizes="96px" />
                <span className={styles.projectText}>
                  <Text className={styles.name}>{card.title}</Text>
                  <Text className={styles.detail}>{card.description}</Text>
                </span>
              </NextLink>
            </li>
          ))}
        </ul>
      )}
      {projectLinks}
    </>
  );
}

export function ProjectRows({ data }: Props) {
  return (
    <>
      <ul className={styles.titles}>
        {data.projects.map(({ path, title, stage }) => (
          <li key={path}>
            <NextLink href={path} className={styles.titleLink}>
              <Text className={styles.name}>{title}</Text>
              {stage && <StageDot stage={stage} />}
            </NextLink>
          </li>
        ))}
      </ul>
      {projectLinks}
    </>
  );
}

// ─── posts and notes ───────────────────────────────────────────

export function Posts({ data }: Props) {
  return (
    <>
      {data.posts.length > 0 ? (
        <TitleList cards={data.posts} />
      ) : (
        <Text className={styles.name}>My hand-written articles. None published yet.</Text>
      )}
      <SeeAll links={[{ label: "All posts", href: "/posts" }]} />
    </>
  );
}

const noteLinks = (
  <SeeAll
    links={[
      { label: "All notes", href: "/notes" },
      { label: "Tags", href: "/tags" },
    ]}
  />
);

export function NoteProjects({ data }: Props) {
  return (
    <>
      <ul className={styles.projectBoxes}>
        {data.noteProjects.map(({ title, path, count }) => (
          <li key={path}>
            <NextLink href={path} className={styles.box}>
              <DotIcon name="folder" />
              <Text className={styles.boxName}>{title}</Text>
              <Text className={styles.detail}>{count}</Text>
            </NextLink>
          </li>
        ))}
      </ul>
      {noteLinks}
    </>
  );
}

export function LatestNotes({ data }: Props) {
  return (
    <>
      <TitleList cards={data.notes} />
      {noteLinks}
    </>
  );
}

// ─── about and contact ─────────────────────────────────────────

const ME = { label: "About me", href: "/about" };
// The project's page until the article about the site is published
const SITE = { label: "About this site", href: "/projects/jaygriff-v4" };
const RESUME = { label: "Resume", href: "/resume" };
const STACK = { label: "My stack", href: "/my-stack" };
const SOURCE = { label: "Source", href: "/source" };
const LICENSE = { label: "License", href: "/license" };

export function AboutTiles() {
  return (
    <div className={styles.tiles}>
      <div className={styles.tile}>
        <NextLink href={ME.href} className={styles.tileTop}>
          <Image src={PORTRAIT} alt="" width={59} height={59} className={styles.face} />
          {ME.label}
        </NextLink>
        <Links links={[RESUME, STACK]} />
      </div>
      <div className={styles.tile}>
        <NextLink href={SITE.href} className={styles.tileTop}>
          <span className={styles.face}>
            <DotIcon name="globe" className={styles.globe} />
          </span>
          {SITE.label}
        </NextLink>
        <Links links={[SOURCE, LICENSE]} />
      </div>
    </div>
  );
}

/** Links as dotted boxes, two by two, each with an icon */
function IconBoxes({ links }: { links: { label: string; href: string; icon: DotIconName }[] }) {
  return (
    <ul className={styles.boxes}>
      {links.map(({ label, href, icon }) => (
        <li key={href} className={styles.iconBox}>
          <AnyLink href={href} className={styles.box}>
            <span className={styles.boxIcon}>
              <DotIcon name={icon} />
            </span>
            <Text className={styles.boxName}>{label}</Text>
          </AnyLink>
        </li>
      ))}
    </ul>
  );
}

/** Me down the left, this site down the right */
export function AboutList() {
  return (
    <>
      <IconBoxes
        links={[
          { ...ME, icon: "person" },
          { ...SITE, icon: "globe" },
          { ...RESUME, icon: "resume" },
          { ...SOURCE, icon: "code" },
          { ...STACK, icon: "laptop" },
          { ...LICENSE, icon: "copyright" },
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
