"use client";

import { createContext, useContext, useId, useState } from "react";
import { DotIcon } from "@/components/site/dot-icon";
import { ExpandAllToggle } from "@/components/site/expand-all-toggle";
import { Text } from "@/components/typography";
import {
  AboutList,
  Contact,
  GameCarousel,
  Gems,
  NoteProjects,
  Posts,
  PROJECT_LOOKS,
  ProjectCards,
  type ProjectLook,
} from "./contents";
import type { MenuData } from "./data";
import styles from "./menu.module.css";

// ─── the switches ──────────────────────────────────────────────

const WIDTHS = ["Narrow", "Wide"] as const;
const PLACES = ["Home", "A note"] as const;
/** The button at each section's end. Dotted: outlined in dots, on a line across. No line: that outline alone. Small: the
 * same, smaller. Small gray: a small gray bar, alone. Link: only words, at the right. One line: on its line, but the open
 * section's name has none under it. Full width: outlined all the way across. Gray: a gray bar on the line */
const BUTTONS = ["Dotted", "No line", "Small", "Small gray", "Link", "One line", "Full width", "Gray"] as const;
type ButtonLook = (typeof BUTTONS)[number];

type Choices = {
  width: (typeof WIDTHS)[number];
  place: (typeof PLACES)[number];
  projects: ProjectLook;
  button: ButtonLook;
};

const start: Choices = { width: "Narrow", place: "Home", projects: "Strips", button: "Link" };

const ChoicesContext = createContext<{ choices: Choices; choose: (change: Partial<Choices>) => void }>({
  choices: start,
  choose: () => {},
});

/** Holds what the simulated menu shows */
export function SimulatorProvider({ children }: { children: React.ReactNode }) {
  const [choices, setChoices] = useState(start);
  return (
    <ChoicesContext value={{ choices, choose: (change) => setChoices({ ...choices, ...change }) }}>
      {children}
    </ChoicesContext>
  );
}

function Group<T extends string>({
  label,
  options,
  value,
  onChoose,
  desktopOnly,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChoose: (value: T) => void;
  desktopOnly?: boolean;
}) {
  return (
    <div role="group" aria-label={label} className={styles.group} data-desktop-only={desktopOnly}>
      <Text className={styles.groupLabel}>{label}</Text>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          className={styles.choice}
          aria-pressed={option === value}
          onClick={() => onChoose(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export function Switches() {
  const { choices, choose } = useContext(ChoicesContext);
  return (
    <div className={styles.switches}>
      <Group label="Screen" options={WIDTHS} value={choices.width} onChoose={(width) => choose({ width })} desktopOnly />
      <Group label="Opened on" options={PLACES} value={choices.place} onChoose={(place) => choose({ place })} />
      <Group
        label="Projects"
        options={PROJECT_LOOKS}
        value={choices.projects}
        onChoose={(projects) => choose({ projects })}
      />
      <Group label="Buttons" options={BUTTONS} value={choices.button} onChoose={(button) => choose({ button })} />
    </div>
  );
}

/** A screen to show the menu in, as wide as a phone or the whole column, scrolling by itself as the menu does */
export function Simulator({ children }: { children: React.ReactNode }) {
  const { choices } = useContext(ChoicesContext);
  return (
    <div className={styles.screen} data-width={choices.width} data-button={choices.button}>
      {children}
    </div>
  );
}

// ─── the menu ──────────────────────────────────────────────────

/** One section: its name in dots, which opens what's in it */
function Section({
  label,
  open,
  current,
  onToggle,
  children,
}: {
  label: string;
  open: boolean;
  current?: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <li className={styles.item}>
      <button
        type="button"
        className={styles.section}
        aria-expanded={open}
        aria-controls={id}
        data-current={current || undefined}
        onClick={onToggle}
      >
        {label}
        <DotIcon name="chevron" className={styles.chevron} />
      </button>
      {/* inert while closed: it's still there, only folded to no height */}
      <div id={id} className={styles.fold} data-open={open || undefined} inert={!open}>
        <div className={styles.clip}>
          <div className={styles.inside}>{children}</div>
        </div>
      </div>
    </li>
  );
}

/** The whole menu. Any number of sections can be open, with a button for all of them at once; wide, where what's open has
 * the other half of the screen, exactly one is, the last to be opened */
export function Menu({ data }: { data: MenuData }) {
  const { choices } = useContext(ChoicesContext);
  const onNote = choices.place === "A note";
  const current = onNote ? "Notes" : null;
  const wide = choices.width === "Wide";
  const [open, setOpen] = useState<string[]>(["Projects"]);
  const shown = wide ? [open.at(-1) ?? current ?? "Projects"] : open;

  function toggle(label: string) {
    const rest = open.filter((other) => other !== label);
    // Wide, choosing the one that's showing leaves it showing
    setOpen(!wide && open.includes(label) ? rest : [...rest, label]);
  }

  const inside: Record<string, React.ReactNode> = {
    Projects: <ProjectCards data={data} look={choices.projects} />,
    Posts: <Posts data={data} />,
    Notes: <NoteProjects data={data} />,
    Gems: <Gems data={data} look="fade dots" />,
    Games: <GameCarousel data={data} look="fade" />,
    About: <AboutList />,
    Contact: <Contact />,
  };

  return (
    <div className={styles.menu}>
      <div className={styles.top}>
        <Text className={styles.siteName}>Jay Griffin</Text>
        <DotIcon name="close" className={styles.close} />
      </div>
      {onNote && (
        <div className={styles.here}>
          <p className={styles.trail}>
            <Text className={styles.parent}>jaygriff-v4</Text>
            <DotIcon name="chevron" className={styles.trailChevron} />
            <Text>Menu sections</Text>
          </p>
          <div className={styles.hereButtons}>
            <span className={styles.hereButton}>
              <DotIcon name="folder" />
              Project notes
            </span>
            <span className={styles.hereButton}>
              <DotIcon name="list" />
              On this page
            </span>
          </div>
        </div>
      )}
      {!wide && (
        <ExpandAllToggle
          anyOpen={open.length > 0}
          onToggle={() => setOpen(open.length > 0 ? [] : Object.keys(inside))}
          className={styles.toggleAll}
        />
      )}
      <ul className={styles.sections}>
        {Object.entries(inside).map(([label, content]) => (
          <Section
            key={label}
            label={label}
            open={shown.includes(label)}
            current={current === label}
            onToggle={() => toggle(label)}
          >
            {content}
          </Section>
        ))}
      </ul>
    </div>
  );
}

/** Three open sections in a row, as wide as a phone, to compare how their buttons and lines add up */
export function ThreeSections({ data, button }: { data: MenuData; button: ButtonLook }) {
  const inside = { Posts: <Posts data={data} />, Notes: <NoteProjects data={data} />, Contact: <Contact /> };
  const [closed, setClosed] = useState<string[]>([]);
  return (
    <div className={styles.sample} data-button={button}>
      <ul className={styles.sampleList}>
        {Object.entries(inside).map(([label, content]) => (
          <Section
            key={label}
            label={label}
            open={!closed.includes(label)}
            onToggle={() =>
              setClosed(closed.includes(label) ? closed.filter((other) => other !== label) : [...closed, label])
            }
          >
            {content}
          </Section>
        ))}
      </ul>
    </div>
  );
}

/** One section on its own, open, as wide as a phone, to compare what could be in it */
export function OneSection({
  label,
  button = "Gray",
  children,
}: {
  label: string;
  button?: ButtonLook;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className={styles.sample} data-button={button}>
      <ul className={styles.sampleList}>
        <Section label={label} open={open} onToggle={() => setOpen(!open)}>
          {children}
        </Section>
      </ul>
    </div>
  );
}
