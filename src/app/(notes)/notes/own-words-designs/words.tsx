"use client";

import { createContext, useContext, useState } from "react";
import { Text } from "@/components/typography";
import styles from "./words.module.css";

/** Two notes to try each design on. The counts are only for show */
const NOTES = {
  "Short title": {
    title: "Summary fields",
    description:
      "Description, intro, TL;DR and in my own words: a job for each, and ways to show them on a note and in the feed.",
    opening:
      "Description and intro are used interchangeably today, and a TL;DR is only a callout typed into the page. Here each field answers a different question.",
    project: "jaygriff-v4",
    date: "Dec 23, 2026",
    sections: 7,
    related: 97,
  },
  "Long title": {
    title: "games.jaygriff.com: a games site with accounts and saved progress",
    description:
      "The plan for jaygriff-games: a new Next.js app from saas-template at games.jaygriff.com that is the home for games, with sign-in and progress saved across devices. Game files stay on the sandboxed artifacts host; the page around a game saves for it.",
    opening: "Status: plan, agreed in outline; nothing built yet. Related: A game SDK and Hosting gems as real apps.",
    project: "jaygriff-games",
    date: "Dec 14, 2026",
    sections: 9,
    related: 46,
  },
};

/** My own words at each length, as a design that suits one line can fall apart at two paragraphs, and most notes have
 * none. The one line is what Jay wrote on /notes/summary-fields; the longer ones are made up (the page says so) */
const WORDS = {
  None: "",
  "One line": "Changing the headers on my note pages with the new design",
  "A few lines":
    "Changing the headers on my note pages with the new design. I had four different fields that all kind of said the same thing, so this is me working out what each one is for. Skip to the first one, that's what I went with.",
  "Two paragraphs":
    "Changing the headers on my note pages with the new design. I had four different fields that all kind of said the same thing, so this is me working out what each one is for. Skip to the first one, that's what I went with.\n\nThe rest is every version I looked at on the way there. Most of them are too blue or too busy, but I like being able to go back and see why I didn't pick them.",
};

const SIZES = ["Phone", "Desktop"] as const;

type Choices = { size: (typeof SIZES)[number]; note: keyof typeof NOTES; words: keyof typeof WORDS };

const start: Choices = { size: "Phone", note: "Long title", words: "One line" };

const ChoicesContext = createContext<{ choices: Choices; choose: (change: Partial<Choices>) => void }>({
  choices: start,
  choose: () => {},
});

/** Holds what every design on the page shows */
export function ChoicesProvider({ children }: { children: React.ReactNode }) {
  const [choices, setChoices] = useState(start);
  return (
    <ChoicesContext value={{ choices, choose: (change) => setChoices({ ...choices, ...change }) }}>
      {children}
    </ChoicesContext>
  );
}

/** The chosen note, and my words on it at the chosen length (empty for none) */
export function useSample() {
  const { choices } = useContext(ChoicesContext);
  return { ...NOTES[choices.note], words: WORDS[choices.words] };
}

/** Round a design, so it reads as a piece of another page: as wide as a phone, or the whole column */
export function Frame({ children }: { children: React.ReactNode }) {
  const { choices } = useContext(ChoicesContext);
  return (
    <div className={styles.frame} data-size={choices.size}>
      {children}
    </div>
  );
}

function Group<T extends string>({
  label,
  options,
  value,
  onChoose,
  className,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChoose: (value: T) => void;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={className ?? styles.group}>
      <Text className={styles.label}>{label}</Text>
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

/** Changes every design at once; it stays in reach down the page */
export function Switches() {
  const { choices, choose } = useContext(ChoicesContext);
  return (
    <div className={styles.switches}>
      <Group
        label="Screen"
        options={SIZES}
        value={choices.size}
        onChoose={(size) => choose({ size })}
        className={styles.screenGroup}
      />
      <Group
        label="Note"
        options={Object.keys(NOTES) as Choices["note"][]}
        value={choices.note}
        onChoose={(note) => choose({ note })}
      />
      <Group
        label="My words"
        options={Object.keys(WORDS) as Choices["words"][]}
        value={choices.words}
        onChoose={(words) => choose({ words })}
      />
    </div>
  );
}
