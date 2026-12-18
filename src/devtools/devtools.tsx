"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { ChevronLeftIcon, ChevronRightIcon, WrenchIcon, XIcon } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { TOOLS, type ToolId } from "./tools";
import styles from "./devtools.module.css";

// The menu's state between pages, in this browser: whether it's open, which tool's page it's on, and which tools are on
const KEY = "jaygriff:devtools";

type State = { open: boolean; view: ToolId | null; on: Partial<Record<ToolId, boolean>> };

const isTool = (id: unknown): id is ToolId => TOOLS.some((t) => t.id === id);

/**
 * The dev menu: a wrench in the bottom left that opens the list of tools (tools.ts), each with its switch. A tool's
 * name opens its own page in the menu, with its controls; the list itself holds only the switches. A tool that's on
 * runs whether the menu is open or not. Mounted once, by the root layout, in development only, so a production build
 * never imports any of it.
 */
export function DevTools() {
  // Nothing on the server or in the first render, so the menu can start from what's saved in this browser
  const browser = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  return browser ? <Menu /> : null;
}

/** What was open and on last time, or the menu closed and every tool off. */
function saved(): State {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (value && typeof value === "object")
      return { open: !!value.open, view: isTool(value.view) ? value.view : null, on: value.on ?? {} };
  } catch {}
  return { open: false, view: null, on: {} };
}

function Menu() {
  const [state, setState] = useState(saved);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  const update = (change: Partial<State>) => setState((s) => ({ ...s, ...change }));
  const setOn = (id: ToolId, on: boolean) => setState((s) => ({ ...s, on: { ...s.on, [id]: on } }));
  const anyOn = TOOLS.some((t) => state.on[t.id]);
  const shown = TOOLS.find((t) => t.id === state.view);

  return (
    <div className={styles.devtools}>
      {/* the tools that are on, running on the page */}
      {TOOLS.map(({ id, Run }) => state.on[id] && <Run key={id} />)}

      {state.open && (
        <div className={styles.menu} role="dialog" aria-label="Dev tools">
          {shown ? (
            // one tool's page: back to the list, its name and switch, what it does, then its controls while it's on
            <>
              <div className={styles.head}>
                <button type="button" className={styles.icon} onClick={() => update({ view: null })} aria-label="All tools">
                  <ChevronLeftIcon />
                </button>
                <span className={styles.title}>{shown.name}</span>
                <Switch
                  size="sm"
                  checked={!!state.on[shown.id]}
                  onCheckedChange={(on) => setOn(shown.id, on)}
                  aria-label={`${shown.name} on`}
                />
              </div>
              <p className={styles.description}>{shown.description}</p>
              {state.on[shown.id] ? (
                <shown.Panel />
              ) : (
                <p className={styles.off}>Switch it on to use it.</p>
              )}
            </>
          ) : (
            // the list: each tool's name, which opens its page, and its switch
            <>
              <div className={styles.head}>
                <span className={styles.heading}>Dev tools</span>
                <button type="button" className={styles.icon} onClick={() => update({ open: false })} aria-label="Close dev tools">
                  <XIcon />
                </button>
              </div>
              <ul className={styles.tools}>
                {TOOLS.map(({ id, name }) => (
                  <li key={id} className={styles.row}>
                    <button type="button" className={styles.open} onClick={() => update({ view: id })}>
                      {name}
                      <ChevronRightIcon />
                    </button>
                    <Switch size="sm" checked={!!state.on[id]} onCheckedChange={(on) => setOn(id, on)} aria-label={`${name} on`} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      <button
        type="button"
        className={styles.launcher}
        onClick={() => update({ open: !state.open })}
        aria-label={state.open ? "Close dev tools" : "Open dev tools"}
        aria-expanded={state.open}
        data-active={anyOn || undefined}
      >
        <WrenchIcon />
      </button>
    </div>
  );
}
