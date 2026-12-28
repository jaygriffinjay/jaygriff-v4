"use client";

import { createContext, useContext, useId, useState } from "react";
import { DotIcon } from "@/components/site/dot-icon";
import { ExpandAllToggle } from "@/components/site/expand-all-toggle";
import { FullscreenLayer } from "@/components/site/fullscreen";
import { About, Contact, Games, Gems, Notes, Posts, Projects } from "@/components/site/menu-contents";
import { navRoutes } from "@/components/site/nav";
import { Text } from "@/components/typography";
import type { Loaded } from "@/hooks/use-menu-data";
import styles from "./designs.module.css";

/** What's in each section, from the real menu, with no page to be on */
function contentsOf(data: Loaded): Record<string, React.ReactNode> {
  return {
    Projects: <Projects data={data} project={null} />,
    Posts: <Posts data={data} />,
    Notes: <Notes data={data} />,
    Gems: <Gems data={data} artifact={null} />,
    Games: <Games data={data} artifact={null} />,
    About: <About />,
    Contact: <Contact />,
  };
}

// ─── the switch ────────────────────────────────────────────────

const LINKS = ["Shown", "Hidden"] as const;
type Links = (typeof LINKS)[number];

const LinksContext = createContext<{ links: Links; setLinks: (links: Links) => void }>({
  links: "Shown",
  setLinks: () => {},
});

/** Holds whether the navbars keep their links, now there's a menu with all of them */
export function LinksProvider({ children }: { children: React.ReactNode }) {
  const [links, setLinks] = useState<Links>("Shown");
  return <LinksContext value={{ links, setLinks }}>{children}</LinksContext>;
}

export function LinksSwitch() {
  const { links, setLinks } = useContext(LinksContext);
  return (
    <div role="group" aria-label="Navbar links" className={styles.switch}>
      <Text className={styles.switchLabel}>Navbar links</Text>
      {LINKS.map((option) => (
        <button
          key={option}
          type="button"
          className={styles.choice}
          aria-pressed={option === links}
          onClick={() => setLinks(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

// ─── the menus ─────────────────────────────────────────────────

/** Names down the left, what's in the chosen one on the right */
function Halves({ data }: { data: Loaded }) {
  const contents = contentsOf(data);
  const [open, setOpen] = useState("Projects");
  return (
    <div className={styles.halves}>
      <ul className={styles.names}>
        {Object.keys(contents).map((label) => (
          <li key={label}>
            <button type="button" className={styles.name} aria-expanded={open === label} onClick={() => setOpen(label)}>
              {label}
              <DotIcon name="chevron" className={styles.arrow} />
            </button>
          </li>
        ))}
      </ul>
      {/* keyed, so a carousel starts from its first card */}
      <div key={open} className={styles.pane}>
        {contents[open]}
      </div>
    </div>
  );
}

/** The phone's sections: each folds open under its name, any number at once */
function Stack({ data }: { data: Loaded }) {
  const contents = contentsOf(data);
  const id = useId();
  const [open, setOpen] = useState(["Projects"]);
  return (
    <div className={styles.stack}>
      <ExpandAllToggle
        anyOpen={open.length > 0}
        onToggle={() => setOpen(open.length > 0 ? [] : Object.keys(contents))}
        className={styles.toggleAll}
      />
      <ul className={styles.stackList}>
        {Object.entries(contents).map(([label, content]) => {
          const on = open.includes(label);
          return (
            <li key={label}>
              <button
                type="button"
                className={styles.name}
                aria-expanded={on}
                aria-controls={`${id}${label}`}
                onClick={() => setOpen(on ? open.filter((other) => other !== label) : [...open, label])}
              >
                {label}
                <DotIcon name="chevron" className={styles.arrow} />
              </button>
              <div id={`${id}${label}`} className={styles.fold} data-open={on || undefined} inert={!on}>
                <div className={styles.clip}>
                  <div className={styles.inside}>{content}</div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Every section, open, in three columns of about the same height */
const COLUMNS = [["Projects", "Posts"], ["Gems", "Games"], ["Notes", "About", "Contact"]];

function Board({ data }: { data: Loaded }) {
  const contents = contentsOf(data);
  return (
    <div className={styles.board}>
      {COLUMNS.map((labels) => (
        <div key={labels[0]} className={styles.column}>
          {labels.map((label) => (
            <section key={label} aria-label={label} className={styles.boardSection}>
              <Text className={styles.boardName}>{label}</Text>
              <div className={styles.inside}>{contents[label]}</div>
            </section>
          ))}
        </div>
      ))}
    </div>
  );
}

// ─── the window ────────────────────────────────────────────────

/** A stand-in for a page, so there's something behind a menu that doesn't cover everything */
function StandIn() {
  return (
    <div className={styles.page} aria-hidden="true">
      <Text className={styles.pageTitle}>A page</Text>
      <div className={styles.picture} />
      <div className={styles.lines}>
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className={styles.line} />
        ))}
      </div>
    </div>
  );
}

/** The navbar's links, each opening its section in a card under it. Once one is open, the mouse moves between them */
function Dropdowns({ data, open, setOpen }: { data: Loaded; open: string | null; setOpen: (open: string | null) => void }) {
  const contents = contentsOf(data);
  return (
    <ul className={styles.links}>
      {navRoutes.map(({ label }) => {
        const content = contents[label];
        const on = open === label;
        return (
          <li key={label} className={styles.linkPlace}>
            <button
              type="button"
              className={styles.link}
              aria-expanded={content ? on : undefined}
              onClick={() => setOpen(on || !content ? null : label)}
              onPointerEnter={(event) => event.pointerType === "mouse" && open && content && setOpen(label)}
            >
              {label}
            </button>
            {on && (
              <div className={styles.dropdown}>
                <div className={styles.dropdownInside}>
                  {content}
                  {label === "About" && contents.Contact}
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

type Design = "full" | "drop" | "dropdowns" | "side" | "board";

/** A mock window with the navbar, a page and one design of the menu, open to start with */
export function Desktop({ design, data }: { design: Design; data: Loaded }) {
  const { links } = useContext(LinksContext);
  const [open, setOpen] = useState(true);
  const [dropdown, setDropdown] = useState<string | null>("Projects");
  // where a game opens fullscreen, outside what scrolls here
  const [layer, setLayer] = useState<HTMLElement | null>(null);
  const isDropdowns = design === "dropdowns";
  const shown = isDropdowns ? dropdown !== null : open;

  function close() {
    setOpen(false);
    setDropdown(null);
  }

  return (
    <FullscreenLayer value={layer}>
      <div className={styles.scroller}>
        <div className={styles.window}>
          <div className={styles.bar}>
            <div className={styles.barInner}>
              <Text className={styles.siteName}>Jay Griffin</Text>
              {isDropdowns ? (
                <Dropdowns data={data} open={dropdown} setOpen={setDropdown} />
              ) : (
                <ul className={styles.links}>
                  {links === "Shown" &&
                    navRoutes.map(({ label }) => (
                      <li key={label}>
                        <Text className={styles.link}>{label}</Text>
                      </li>
                    ))}
                </ul>
              )}
              {!isDropdowns && (
                <button
                  type="button"
                  className={styles.menuButton}
                  aria-label={open ? "Close menu" : "Open menu"}
                  aria-expanded={open}
                  onClick={() => setOpen(!open)}
                >
                  <DotIcon name="chevronBold" />
                </button>
              )}
            </div>
          </div>
          <StandIn />

          {shown && (design === "drop" || design === "side" || isDropdowns) && (
            <button type="button" className={styles.shade} aria-label="Close menu" onClick={close} />
          )}
          {open && !isDropdowns && (
            <div className={styles.menu} data-design={design}>
              {design !== "drop" && (
                <div className={styles.menuTop}>
                  {design !== "side" && <Text className={styles.siteName}>Jay Griffin</Text>}
                  <button type="button" className={styles.close} aria-label="Close menu" onClick={close}>
                    <DotIcon name="close" />
                  </button>
                </div>
              )}
              {design === "side" ? <Stack data={data} /> : design === "board" ? <Board data={data} /> : <Halves data={data} />}
            </div>
          )}
        </div>
      </div>
      <div ref={setLayer} />
    </FullscreenLayer>
  );
}
