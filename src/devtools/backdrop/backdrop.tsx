"use client";

import { useEffect, useSyncExternalStore } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { BACKDROPS, type BackdropId } from "./options";
import styles from "./backdrop.module.css";

// Where the chosen backdrop is kept between pages, in this browser
const KEY = "jaygriff:devtools:backdrop";

const isBackdrop = (id: string | null): id is BackdropId => BACKDROPS.some((b) => b.id === id);

// The chosen backdrop, shared by what runs on the page and the panel. Read the first time it's asked for (in the
// browser: the menu renders nothing on the server): a link's ?backdrop= first, then the one last chosen
let chosen: BackdropId | null = null;
const listeners = new Set<() => void>();

const store = {
  get(): BackdropId {
    if (chosen === null) {
      const asked = new URLSearchParams(location.search).get("backdrop");
      const saved = localStorage.getItem(KEY);
      chosen = isBackdrop(asked) ? asked : isBackdrop(saved) ? saved : "current";
    }
    return chosen;
  },
  set(id: BackdropId) {
    chosen = id;
    localStorage.setItem(KEY, id);
    listeners.forEach((listener) => listener());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
};

const useBackdrop = () => useSyncExternalStore(store.subscribe, store.get, () => "current" as BackdropId);

/** The backdrop after or before this one, round the list. */
const stepFrom = (id: BackdropId, by: number) => {
  const index = BACKDROPS.findIndex((b) => b.id === id);
  return BACKDROPS[(index + by + BACKDROPS.length) % BACKDROPS.length].id;
};

/**
 * What the backdrop tool does while it's on: sets data-backdrop-try on <html>, which backdrop.module.css turns into
 * that backdrop by overriding the site's --backdrop (the site knows nothing of it), and steps through them on [ and ],
 * outside a field. Switched off, it takes the attribute away and the site has its own backdrop again.
 */
export function BackdropRun() {
  const id = useBackdrop();

  useEffect(() => {
    const root = document.documentElement;
    if (id === "current") delete root.dataset.backdropTry;
    else root.dataset.backdropTry = id;
  }, [id]);

  useEffect(() => () => void delete document.documentElement.dataset.backdropTry, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, [contenteditable]")) return;
      if (event.key === "[") store.set(stepFrom(store.get(), -1));
      if (event.key === "]") store.set(stepFrom(store.get(), 1));
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // the hook the module's backdrops hang on: present only while the tool is on
  return <span hidden className={styles.tool} />;
}

/** The backdrop tool's panel in the menu: the one showing with arrows to step, and every backdrop to pick from. */
export function BackdropPanel() {
  const id = useBackdrop();
  const index = BACKDROPS.findIndex((b) => b.id === id);

  return (
    <div className={styles.panel}>
      <div className={styles.stepper}>
        <button type="button" className={styles.arrow} onClick={() => store.set(stepFrom(id, -1))} aria-label="Previous backdrop">
          <ChevronLeftIcon />
        </button>
        <span className={styles.current}>
          <span className={styles.count}>
            {index + 1}/{BACKDROPS.length}
          </span>
          {BACKDROPS[index].name}
        </span>
        <button type="button" className={styles.arrow} onClick={() => store.set(stepFrom(id, 1))} aria-label="Next backdrop">
          <ChevronRightIcon />
        </button>
      </div>
      <ul className={styles.list}>
        {BACKDROPS.map((b) => (
          <li key={b.id}>
            <button type="button" className={styles.option} data-active={b.id === id || undefined} onClick={() => store.set(b.id)}>
              {b.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
