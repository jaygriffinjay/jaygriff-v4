"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useScrollLock } from "@base-ui/utils/useScrollLock";
import { cn } from "@/lib/utils";
import { ArtifactDock, type DockLink } from "./artifact-dock";
import styles from "./fullscreen.module.css";

/** What the content is told: whether it fills the screen, a number that changes on each restart, and how to minimize (say, before following a link to the page behind). */
export type FullscreenState = { expanded: boolean; run: number; minimize: () => void };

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
  more,
  poster,
  onExpandedChange,
  onRestart,
  className,
  children,
}: {
  /** The name, on the dock and for screen readers. */
  title: string;
  /** What it is, in the dock's ellipsis. */
  description?: string | null;
  /** Its own page, for the dock's About; left out on that page itself. */
  href?: string;
  /** Where the dock's ellipsis offers more of the same; all artifacts unless given. */
  more?: DockLink;
  /** Stands in for the content, as a card's picture or a button: pressing it opens the content fullscreen. */
  poster?: React.ReactNode;
  onExpandedChange?: (expanded: boolean) => void;
  onRestart?: () => void;
  className?: string;
  /** The content, told whether it's expanded and when it restarts (key on `run` to start it afresh). */
  children: (state: FullscreenState) => React.ReactNode;
}) {
  const hasPoster = poster !== undefined;
  const root = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [run, setRun] = useState(0);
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

  // Escape minimizes, except when it's closing the ellipsis's card. Not heard while an artifact's frame has focus
  useEffect(() => {
    if (!expanded) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || root.current?.querySelector('[aria-expanded="true"]')) return;
      toggle(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [expanded, toggle]);

  // With a poster, the content and dock exist only while expanded, so nothing loads until it's opened
  const live = !hasPoster || expanded;

  return (
    <div ref={root} className={styles.root} data-expanded={expanded ? "" : undefined} data-poster={hasPoster ? "" : undefined}>
      {poster}
      {live && (
        // The content and its dock together: a column on the page; the whole screen when expanded
        <div className={styles.stage}>
          <div className={cn(styles.content, className)}>{children({ expanded, run, minimize: () => toggle(false, false) })}</div>
          <ArtifactDock
            className={styles.dock}
            title={title}
            description={description}
            aboutHref={href}
            more={more}
            expanded={expanded}
            onToggle={() => toggle(!expanded)}
            onRestart={() => {
              onRestart?.();
              setRun(run + 1);
            }}
          />
        </div>
      )}
      {hasPoster && !expanded && (
        // The whole poster is the button: it opens the content fullscreen, where its dock is. It lies over the poster, invisible (a button can't wrap a card's link)
        <button type="button" className={styles.open} aria-label={`Open ${title} fullscreen`} onClick={() => toggle(true)} />
      )}
    </div>
  );
}
