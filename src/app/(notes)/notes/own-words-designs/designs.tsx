"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { LayersIcon, ListIcon } from "lucide-react";
import { DotIcon, type DotIconName } from "@/components/site/dot-icon";
import { Paragraph, Text } from "@/components/typography";
import { PORTRAIT } from "@/lib/site-images";
import { cn } from "@/lib/utils";
import { useSample } from "./words";
import styles from "./designs.module.css";

/*
 * Each design is a note's whole header: its title, description, author and date, Jay's own words, and the three things
 * that open more (the project's notes, the page's contents, related notes). On a desktop the sidebar and the contents
 * rail stand in for the first two, so `phoneOnly` leaves them out there. The buttons only look like buttons, apart from
 * the title's chevron in Now and the More in 8.
 */

// ─── the parts they share ──────────────────────────────────────

function NoteTitle() {
  return <Text className={styles.title}>{useSample().title}</Text>;
}

function Description() {
  return <Text className={styles.description}>{useSample().description}</Text>;
}

function Opening() {
  return <Paragraph>{useSample().opening}</Paragraph>;
}

const rule = <div className={styles.rule} />;

/** Something to press: a dotted icon and a word, as the author row's parts are now */
function Part({ icon, phoneOnly, children }: { icon?: DotIconName; phoneOnly?: boolean; children: React.ReactNode }) {
  return (
    <span className={cn(styles.part, phoneOnly && styles.phoneOnly)}>
      <button type="button" className={styles.button}>
        {icon && <DotIcon name={icon} />}
        {children}
      </button>
    </span>
  );
}

/** Parts in a row, a short rule between each two */
function Row({ children }: { children: React.ReactNode }) {
  return <div className={styles.row}>{children}</div>;
}

const author = (
  <Part key="author" icon="person">
    Jay Griffin
  </Part>
);

function DatePart() {
  return <Part icon="calendar">{useSample().date}</Part>;
}

function RelatedPart() {
  return <Part icon="tag">Related {useSample().related}</Part>;
}

/** The two buttons over the title now: gray, outlined, with line icons */
function OutlinedButtons() {
  return (
    <div className={cn(styles.outlinedRow, styles.phoneOnly)}>
      <button type="button" className={styles.outlined}>
        <LayersIcon aria-hidden="true" />
        Also in this project
      </button>
      <button type="button" className={styles.outlined}>
        <ListIcon aria-hidden="true" />
        On this page
      </button>
    </div>
  );
}

/** Jay's words in a speech bubble from his face, with `signature` under it; nothing at all when he hasn't written any */
function Bubble({ signature }: { signature?: React.ReactNode }) {
  const { words } = useSample();
  if (!words) return null;
  return (
    <div className={styles.speech}>
      <Image src={PORTRAIT} alt="Jay" width={56} height={56} className={styles.face} />
      <div className={styles.said}>
        <div className={styles.bubble}>
          {words.split("\n\n").map((paragraph) => (
            <Paragraph key={paragraph}>{paragraph}</Paragraph>
          ))}
        </div>
        {signature}
      </div>
    </div>
  );
}

/** A dotted line that grows into a box round what's folded in it, as a note's does now (note-disclosure.tsx) */
function FoldingLine({ id, open, children }: { id: string; open: boolean; children: React.ReactNode }) {
  return (
    <div id={id} className={styles.fold} data-open={open || undefined} inert={!open}>
      <div className={styles.foldClip}>
        <div className={styles.foldInside}>{children}</div>
      </div>
    </div>
  );
}

// ─── the two to keep ───────────────────────────────────────────

/** What a note has now: the title opens the words */
export function Now() {
  const { words } = useSample();
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={styles.note}>
      <OutlinedButtons />
      {words ? (
        <button
          type="button"
          className={styles.titleButton}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
        >
          <NoteTitle />
          <DotIcon name="chevronBold" className={styles.chevron} />
        </button>
      ) : (
        <NoteTitle />
      )}
      <Description />
      <Row>
        {author}
        <DatePart />
        <RelatedPart />
      </Row>
      {words ? (
        <FoldingLine id={id} open={open}>
          <Bubble />
        </FoldingLine>
      ) : (
        rule
      )}
      <Opening />
    </div>
  );
}

/** The words always out, in their bubble, with no box */
export function LoseTheBox() {
  return (
    <div className={styles.note}>
      <OutlinedButtons />
      <NoteTitle />
      <Description />
      <Row>
        {author}
        <DatePart />
        <RelatedPart />
      </Row>
      <Bubble />
      {rule}
      <Opening />
    </div>
  );
}

// ─── new ones, all with the box lost ───────────────────────────

/** 3: everything you can press is in the author row, in one style */
export function OneRow() {
  return (
    <div className={styles.note}>
      <NoteTitle />
      <Description />
      <Row>
        {author}
        <DatePart />
        <Part icon="list" phoneOnly>
          Contents
        </Part>
        <Part icon="folder" phoneOnly>
          Project
        </Part>
        <RelatedPart />
      </Row>
      <Bubble />
      {rule}
      <Opening />
    </div>
  );
}

/** 4: the project's name over the title, where a breadcrumb goes, with the contents across from it */
export function ProjectOnTop() {
  const { project } = useSample();
  return (
    <div className={styles.note}>
      <div className={cn(styles.top, styles.phoneOnly)}>
        <button type="button" className={styles.button}>
          <DotIcon name="folder" />
          {project}
        </button>
        <button type="button" className={styles.button}>
          <DotIcon name="list" />
          Contents
        </button>
      </div>
      <NoteTitle />
      <Description />
      <Row>
        {author}
        <DatePart />
        <RelatedPart />
      </Row>
      <Bubble />
      {rule}
      <Opening />
    </div>
  );
}

/** 5: the bubble is signed, so the author row isn't needed. A note with no words keeps the row */
export function Signed() {
  const { words, date } = useSample();
  return (
    <div className={styles.note}>
      <NoteTitle />
      <Description />
      {words ? (
        <Bubble
          signature={
            <Row>
              <Part>Jay Griffin</Part>
              <Part>{date}</Part>
            </Row>
          }
        />
      ) : (
        <Row>
          {author}
          <DatePart />
        </Row>
      )}
      <Row>
        <Part icon="list" phoneOnly>
          Contents
        </Part>
        <Part icon="folder" phoneOnly>
          Project
        </Part>
        <RelatedPart />
      </Row>
      {rule}
      <Opening />
    </div>
  );
}

/** 6: the dotted line becomes a strip of three keys. A desktop only needs one of them, so there it goes in the author row */
export function Keys() {
  const { related } = useSample();
  const keys: { icon: DotIconName; label: string }[] = [
    { icon: "list", label: "Contents" },
    { icon: "folder", label: "Project" },
    { icon: "tag", label: `Related ${related}` },
  ];
  return (
    <div className={styles.note}>
      <NoteTitle />
      <Description />
      <Row>
        {author}
        <DatePart />
        <span className={cn(styles.part, styles.desktopOnly)}>
          <button type="button" className={styles.button}>
            <DotIcon name="tag" />
            Related {related}
          </button>
        </span>
      </Row>
      <Bubble />
      <div className={cn(styles.keys, styles.phoneOnly)}>
        {keys.map(({ icon, label }) => (
          <button key={label} type="button" className={styles.key}>
            <DotIcon name={icon} />
            {label}
          </button>
        ))}
      </div>
      <div className={cn(styles.rule, styles.desktopOnly)} />
      <Opening />
    </div>
  );
}

/** 7: a table of facts, each row a dotted leader across to its answer, as a contents page in a book has */
export function Facts() {
  const { date, project, sections, related } = useSample();
  const facts = [
    { label: "Author", value: "Jay Griffin" },
    { label: "Date", value: date },
    { label: "Project", value: project, phoneOnly: true },
    { label: "On this page", value: `${sections} sections`, phoneOnly: true },
    { label: "Related", value: `${related} notes` },
  ];
  return (
    <div className={styles.note}>
      <NoteTitle />
      <Description />
      <Bubble />
      <div className={styles.facts}>
        {facts.map(({ label, value, phoneOnly }) => (
          <button key={label} type="button" className={cn(styles.fact, phoneOnly && styles.phoneOnly)}>
            <Text>{label}</Text>
            <span className={styles.leader} />
            <Text className={styles.factValue}>{value}</Text>
          </button>
        ))}
      </div>
      {rule}
      <Opening />
    </div>
  );
}

/** 8: author, date and one More, which opens the dotted line into a box, the way the title does now */
export function OneMore() {
  const { project, sections, related } = useSample();
  const [open, setOpen] = useState(false);
  const id = useId();
  const links: { icon: DotIconName; label: string; detail: string }[] = [
    { icon: "list", label: "On this page", detail: `${sections} sections` },
    { icon: "folder", label: "Project", detail: project },
    { icon: "tag", label: "Related notes", detail: String(related) },
  ];
  return (
    <div className={styles.note}>
      <NoteTitle />
      <Description />
      <Bubble />
      <Row>
        {author}
        <DatePart />
        <span className={cn(styles.part, styles.phoneOnly)}>
          <button
            type="button"
            className={styles.button}
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen(!open)}
          >
            More
            <DotIcon name="chevron" className={styles.moreChevron} />
          </button>
        </span>
        <span className={cn(styles.part, styles.desktopOnly)}>
          <button type="button" className={styles.button}>
            <DotIcon name="tag" />
            Related {related}
          </button>
        </span>
      </Row>
      <div className={styles.phoneOnly}>
        <FoldingLine id={id} open={open}>
          {links.map(({ icon, label, detail }) => (
            <button key={label} type="button" className={styles.moreLink}>
              <DotIcon name={icon} />
              {label}
              <Text className={styles.moreDetail}>{detail}</Text>
            </button>
          ))}
        </FoldingLine>
      </div>
      <div className={cn(styles.rule, styles.desktopOnly)} />
      <Opening />
    </div>
  );
}
