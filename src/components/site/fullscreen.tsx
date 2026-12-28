"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal, flushSync } from "react-dom";
import { useScrollLock } from "@base-ui/utils/useScrollLock";
import { useMedia } from "@/lib/device";
import { cn } from "@/lib/utils";
import { ArtifactDock, type Placement } from "./artifact-dock";
import styles from "./fullscreen.module.css";

/** What the content is told: whether it fills the screen, a number that changes on each restart, and how to minimize (say, before following a link to the page behind). */
export type FullscreenState = { expanded: boolean; run: number; minimize: () => void };

/**
 * Where a poster's content goes while it's expanded, when it can't stay in the poster's own box: an element outside
 * whatever scrolls, clips or moves the posters (the phone menu's carousels), since a fixed layer inside those isn't
 * reliably the whole screen. Without one, the content stays where its poster is.
 */
export const FullscreenLayer = createContext<HTMLElement | null>(null);

/**
 * Anything that can expand over the whole page, with the dock under it: its name, restart, fullscreen, and an ellipsis
 * for what tells about it. An artifact's frame is one; a React view of the site's own data (the tag cloud) is another.
 * Expanding morphs between the two sizes where the browser supports view transitions; Escape minimizes; the page
 * behind doesn't scroll. With a poster, the content isn't mounted until the poster is pressed, and minimizing removes
 * it again.
 */
export function Fullscreen({
  title,
  description,
  href,
  poster,
  onExpandedChange,
  onRestart,
  fill,
  className,
  children,
}: {
  /** The name, on the dock and for screen readers. */
  title: string;
  /** What it is, in the dock's ellipsis. */
  description?: string | null;
  /** Its own page, for the dock's About; left out on that page itself. */
  href?: string;
  /** Stands in for the content, as a card's picture or a button: pressing it opens the content fullscreen. */
  poster?: React.ReactNode;
  onExpandedChange?: (expanded: boolean) => void;
  onRestart?: () => void;
  /** Fills the height of what holds it, the content taking what the dock leaves, rather than the content's own height. */
  fill?: boolean;
  className?: string;
  /** The content, told whether it's expanded and when it restarts (key on `run` to start it afresh). */
  children: (state: FullscreenState) => React.ReactNode;
}) {
  const hasPoster = poster !== undefined;
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const layer = useContext(FullscreenLayer);
  const [expanded, setExpanded] = useState(false);
  const [run, setRun] = useState(0);
  // On a phone, expanded, the dock waits at the top, pulled down when wanted, leaving the bottom to the thumbs
  const handheld = useMedia("handheld");
  const pull = usePull(expanded && handheld, stage);
  const [placement, setPlacement] = usePlacement();
  // The latest callback, so toggle stays the same function (and the ?fullscreen check runs once) when a parent passes a new one each render
  const onChange = useRef(onExpandedChange);
  useEffect(() => {
    onChange.current = onExpandedChange;
  });

  /** Expands or minimizes, morphing between the two where the browser supports view transitions. */
  const toggle = useCallback(
    (next: boolean, animate = true) => {
      const el = root.current;
      if (!el) return;
      const apply = () => {
        // The expanded stage leaves the page's flow, so the box keeps its height meanwhile
        if (next) el.style.height = `${el.offsetHeight}px`;
        if (animate) flushSync(() => setExpanded(next));
        else setExpanded(next);
        onChange.current?.(next);
        if (!next) el.style.removeProperty("height");
        // Content shown in its own page gets a link that opens it expanded; a poster's page has more than one
        if (!hasPoster) {
          const url = new URL(location.href);
          if (next) url.searchParams.set("fullscreen", "");
          else url.searchParams.delete("fullscreen");
          history.replaceState(history.state, "", url);
        }
      };
      const smooth =
        animate && typeof document.startViewTransition === "function" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (smooth) {
        // A transition name must be unique on the page, so a feed's posters carry theirs only while one of them morphs
        el.setAttribute("data-morphing", "");
        document.startViewTransition(apply).finished.finally(() => el.removeAttribute("data-morphing"));
      } else apply();
    },
    [hasPoster],
  );

  // A link with ?fullscreen opens it expanded
  useEffect(() => {
    if (!hasPoster && new URLSearchParams(location.search).has("fullscreen")) toggle(true, false);
  }, [toggle, hasPoster]);

  // The page behind doesn't scroll. Base UI's lock, the one its dialogs and drawers use: overflow on <html> alone doesn't stop a touch scroll on iOS
  useScrollLock(expanded);

  // Escape minimizes, except when it's closing the ellipsis's card. Not heard while an artifact's frame has focus.
  // Caught on the way down, before a dialog it's inside (a post's viewer) can take the key to close itself; marked as
  // handled (defaultPrevented), so that dialog can tell and stay open
  useEffect(() => {
    if (!expanded) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || stage.current?.querySelector('[aria-expanded="true"]')) return;
      event.preventDefault();
      toggle(false);
    };
    window.addEventListener("keydown", onKey, { capture: true });
    return () => window.removeEventListener("keydown", onKey, { capture: true });
  }, [expanded, toggle]);

  // With a poster, the content and dock exist only while expanded, so nothing loads until it's opened
  const live = !hasPoster || expanded;
  // for the content to minimize itself, straight back with no morph
  const minimize = useCallback(() => toggle(false, false), [toggle]);

  const content = live && (
    // The content and its dock together: a column on the page; the whole screen when expanded
    <div
      ref={stage}
      className={styles.stage}
      data-pull={pull.state ?? undefined}
      data-placement={pull.state ? placement.align : undefined}
      data-compact={pull.state && placement.compact ? "" : undefined}
    >
      <div className={cn(styles.content, className)}>
        {/* minimize reads the root's ref, but only when the content calls it, from a click, never while rendering;
            the rule can't tell from a function handed to the content */}
        {/* eslint-disable-next-line react-hooks/refs */}
        {children({ expanded, run, minimize })}
      </div>
      {pull.state && pull.state !== "open" && (
        // The strip along the top that pulls the dock down: over the content, so it costs no height, only taps
        // in it (the content is a frame whose touches the page never sees, so the page needs a strip of its own
        // to hear a swipe). A tap or a swipe down opens the dock. Gone once the dock is down, so a tap beside
        // the dock reaches the content, which puts the dock away; kept while it slides in, so the calling tap's
        // late mouse events land on the strip, not the content
        <button type="button" className={styles.pull} aria-label="Show controls" {...pull.strip} />
      )}
      <ArtifactDock
        className={styles.dock}
        {...pull.dock}
        placement={pull.state ? placement : undefined}
        onPlacementChange={setPlacement}
        title={title}
        description={description}
        aboutHref={href}
        expanded={expanded}
        onToggle={() => toggle(!expanded)}
        onRestart={() => {
          onRestart?.();
          setRun(run + 1);
        }}
      />
    </div>
  );

  return (
    <div
      ref={root}
      className={styles.root}
      data-expanded={expanded ? "" : undefined}
      data-poster={hasPoster ? "" : undefined}
      data-fill={fill ? "" : undefined}
    >
      {poster}
      {hasPoster && expanded && layer
        ? // In a box of its own there, marked as this one is, which is what the stage's styles go by
          createPortal(
            <div className={styles.root} data-expanded="" data-poster="">
              {content}
            </div>,
            layer,
          )
        : content}
      {hasPoster && !expanded && (
        // The whole poster is the button: it opens the content fullscreen, where its dock is. It lies over the poster, invisible (a button can't wrap a card's link)
        <button type="button" className={styles.open} aria-label={`Open ${title} fullscreen`} onClick={() => toggle(true)} />
      )}
    </div>
  );
}

/** Where the pull-down dock's placement is kept between visits, in this browser. */
const PLACEMENT_KEY = "jaygriff:dock-placement";
const DEFAULT_PLACEMENT: Placement = { align: "center", compact: false, minimize: true, restart: true };

/** Reads the saved placement. Each part is kept only if it's a value it can be, so a choice saved before a part
 * existed keeps the rest. */
function parsePlacement(raw: string | null): Placement {
  const placement = { ...DEFAULT_PLACEMENT };
  try {
    const saved = JSON.parse(raw ?? "null");
    if (["left", "center", "right"].includes(saved?.align)) placement.align = saved.align;
    for (const key of ["compact", "minimize", "restart"] as const) {
      if (typeof saved?.[key] === "boolean") placement[key] = saved[key];
    }
  } catch {}
  return placement;
}

// The one placement every fullscreen on the page reads: the stored text and what it parsed to, so each render gets the
// same object back until it changes (useSyncExternalStore needs that). Told of a change made here (listeners) or in
// another tab (the storage event)
let cached: { raw: string | null; placement: Placement } | null = null;
const listeners = new Set<() => void>();

const placementStore = {
  get(): Placement {
    const raw = localStorage.getItem(PLACEMENT_KEY);
    if (!cached || cached.raw !== raw) cached = { raw, placement: parsePlacement(raw) };
    return cached.placement;
  },
  set(next: Placement) {
    localStorage.setItem(PLACEMENT_KEY, JSON.stringify(next));
    listeners.forEach((listener) => listener());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => event.key === PLACEMENT_KEY && listener();
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  },
};

/**
 * How the pull-down dock sits, chosen in its ellipsis and remembered for every artifact, since what an artifact keeps
 * under the top of the screen differs from one to the next. One setting for the whole site in this browser: every
 * fullscreen reads it live, so a change in one is the same in all, on this page and in other tabs. Centred and full
 * until chosen. The server has no say (it renders the default), which is fine: nothing shows the placement until
 * fullscreen on a phone, after a tap.
 */
function usePlacement() {
  const placement = useSyncExternalStore(placementStore.subscribe, placementStore.get, () => DEFAULT_PLACEMENT);
  return [placement, placementStore.set] as const;
}

/** Where the pull-down dock is: out of sight, sliding down under the finger that called it (and deaf to it), or down. */
type PullState = "idle" | "opening" | "open";

/** How far a finger has to travel to count as a swipe, in px. */
const SWIPE = 16;
/** How long the open dock waits, after the last touch on it, before going back up, in ms. */
const OPEN_WAIT = 4000;
/** How long the dock ignores touches after a tap on the strip calls it: the dock lands under that finger, and the
 * phone's mouse events for the tap, sent after it lifts, would otherwise press or light the button there, in ms. */
const ARRIVE = 400;

/**
 * The pull-down dock on a phone. On entering fullscreen the dock shows at the top, so you know it's there, and goes up
 * after its wait; then nothing shows. A tap or a swipe down on the strip along the top brings it back down over the
 * content. A touch on an artifact puts it away (the touch still counts in the artifact), as does a swipe up on the
 * dock, and it goes by itself once it's been left alone a few seconds (for content that can't say it was touched),
 * unless its ellipsis has a panel open.
 */
function usePull(active: boolean, stage: React.RefObject<HTMLDivElement | null>) {
  const [state, setState] = useState<PullState>(active ? "open" : "idle");
  // Bumped by each touch on the open dock, to start its wait again
  const [poke, setPoke] = useState(0);
  const startY = useRef<number | null>(null);
  // A swipe that a click may follow, so the click doesn't count again
  const swiped = useRef(false);

  // On entering fullscreen the dock shows, so you know it's there, and goes up after its wait; on leaving, back to rest
  const [wasActive, setWasActive] = useState(active);
  if (active !== wasActive) {
    setWasActive(active);
    setState(active ? "open" : "idle");
  }

  // A touch on the content puts the dock away, as a tap outside closes a menu. The content can't be seen through, being
  // a frame, so an artifact says it's been touched (a script goatboat's artifacts worker adds to each); the touch still
  // reaches the artifact. Only from a frame in this fullscreen, and never while the ellipsis's panel is open
  useEffect(() => {
    if (!active || state === "idle") return;
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type !== "jaygriff:touch") return;
      const frames = Array.from(stage.current?.querySelectorAll("iframe") ?? []);
      if (!frames.some((frame) => frame.contentWindow === event.source)) return;
      if (stage.current?.querySelector('[aria-expanded="true"], [data-popup-open]')) return;
      setState("idle");
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [active, state, stage]);

  // Called from the strip, the dock listens once it has landed
  useEffect(() => {
    if (state !== "opening") return;
    const timer = setTimeout(() => setState("open"), ARRIVE);
    return () => clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    if (!active || state === "idle") return;
    const timer = setTimeout(() => {
      // Never while the ellipsis's panel is open: its button says so either way, depending on the panel's kind
      if (stage.current?.querySelector('[aria-expanded="true"], [data-popup-open]')) setPoke((n) => n + 1);
      else setState("idle");
    }, OPEN_WAIT);
    return () => clearTimeout(timer);
  }, [active, state, poke, stage]);

  return {
    state: active ? state : null,
    /** The strip's handlers: a swipe down, a tap, or a screen reader's activation opens the dock. */
    strip: {
      onPointerDown: (event: React.PointerEvent) => {
        startY.current = event.clientY;
        swiped.current = false;
      },
      onPointerUp: (event: React.PointerEvent) => {
        if (startY.current === null) return;
        const down = event.clientY - startY.current;
        startY.current = null;
        if (down > SWIPE) {
          swiped.current = true;
          setState("opening");
        }
      },
      onClick: () => {
        if (swiped.current) swiped.current = false;
        else setState("opening");
      },
    },
    /** The dock's handlers: any touch starts its wait again; a swipe up puts it away. Only touches on the dock itself:
     * React passes a portal's events up its own tree, so a drag in the ellipsis's drawer (portalled to the end of the
     * body, but the dock's child in React) would reach these too, and a drag up there would put the dock away. */
    dock: active
      ? {
          onPointerDown: (event: React.PointerEvent) => {
            if (!event.currentTarget.contains(event.target as Node)) return;
            startY.current = event.clientY;
            setPoke((n) => n + 1);
          },
          onPointerUp: (event: React.PointerEvent) => {
            if (!event.currentTarget.contains(event.target as Node) || startY.current === null) return;
            const moved = event.clientY - startY.current;
            startY.current = null;
            if (moved < -SWIPE) setState("idle");
          },
        }
      : {},
  };
}
