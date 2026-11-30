"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useScrollLock } from "@base-ui/utils/useScrollLock";
import { Maximize2Icon } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { ArtifactDock } from "./artifact-dock";
import styles from "./artifact.module.css";

const sizes = { sm: styles.sm, md: styles.md, lg: styles.lg };

// A reported height is capped, so a page that grows with its frame can't run away
const MAX_HEIGHT = 10000;
// The frame's border takes this much from the height set on it, so the page inside would otherwise be this short
const BORDER = 2;

/**
 * An HTML artifact shown in a frame inside a page, with its dock: a bar under it with its name, restart, fullscreen
 * and an ellipsis for what tells about it, sticky to the bottom of the window while the artifact is on screen. The frame
 * is sized once, to the height the artifact reports after it loads, and can expand over the whole page.
 */
export function Artifact({
  src,
  title,
  description,
  size = "md",
  poster,
  href,
  className,
}: {
  /** The full URL of the artifact's HTML file, where it's hosted. */
  src: string;
  /** The artifact's name: for screen readers, and on its dock. */
  title: string;
  /** What it is, in the dock's ellipsis. */
  description?: string | null;
  /** The frame's minimum height, and its height until the artifact reports its own. */
  size?: keyof typeof sizes;
  /** A picture standing in for the artifact, as in a card. With one, the card is the picture and a fullscreen button: no frame or dock is loaded until Fullscreen is chosen, and minimizing removes them again. */
  poster?: React.ReactNode;
  /** The path of the artifact's own page, for the dock's About; left out on that page itself. */
  href?: string;
  className?: string;
}) {
  const hasPoster = poster !== undefined;
  const root = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  // A poster's frame loads on demand; this is whether it has yet, so a spinner can cover the wait
  const [loaded, setLoaded] = useState(false);
  // Restart mounts a new frame, which loads the artifact afresh
  const [run, setRun] = useState(0);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      const { type, height } = event.data ?? {};
      if (type !== "jaygriff:size" || typeof height !== "number" || !Number.isFinite(height)) return;
      // Measured while expanded, a page would report the screen's height, not its own
      if (root.current?.hasAttribute("data-expanded")) return;
      setHeight(Math.min(MAX_HEIGHT, Math.round(height) + BORDER));
      // The first report is the only one; the frame never resizes again
      window.removeEventListener("message", onMessage);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  /** Expands or minimizes the frame, morphing between the two where the browser supports view transitions. */
  const toggle = useCallback((next: boolean, animate = true) => {
    const el = root.current;
    if (!el) return;
    const apply = () => {
      // The expanded stage leaves the page's flow, so the box keeps its height meanwhile
      if (next) el.style.height = `${el.offsetHeight}px`;
      if (next) setLoaded(false);
      if (animate) flushSync(() => setExpanded(next));
      else setExpanded(next);
      if (!next) el.style.removeProperty("height");
      // A poster's page is the feed, which has no single artifact to link to
      if (!hasPoster) {
        const url = new URL(location.href);
        if (next) url.searchParams.set("fullscreen", "");
        else url.searchParams.delete("fullscreen");
        history.replaceState(history.state, "", url);
      }
    };
    const smooth = animate && typeof document.startViewTransition === "function" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (smooth) {
      // A transition name must be unique on the page, so a feed's artifacts carry theirs only while one of them morphs
      el.setAttribute("data-morphing", "");
      document.startViewTransition(apply).finished.finally(() => el.removeAttribute("data-morphing"));
    } else apply();
  }, [hasPoster]);

  // A link with ?fullscreen opens the artifact expanded
  useEffect(() => {
    if (!hasPoster && new URLSearchParams(location.search).has("fullscreen")) toggle(true, false);
  }, [toggle, hasPoster]);

  // The page behind an expanded artifact doesn't scroll. Base UI's lock, the one its dialogs and drawers use: overflow on <html> alone doesn't stop a touch scroll on iOS
  useScrollLock(expanded);

  // Escape minimizes, except when it's closing the ellipsis's card. Not heard while the artifact itself has focus
  useEffect(() => {
    if (!expanded) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || root.current?.querySelector('[aria-expanded="true"]')) return;
      toggle(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [expanded, toggle]);

  const sized = height !== null;
  // With a poster, the frame and dock exist only while expanded, so nothing loads until Fullscreen is chosen
  const live = !hasPoster || expanded;

  return (
    <div ref={root} className={styles.root} data-expanded={expanded ? "" : undefined} data-poster={hasPoster ? "" : undefined}>
      {poster}
      {live && (
        // The frame and its dock together: a column on the page, so the dock can stick while the frame scrolls past; the whole screen when expanded
        <div className={styles.stage}>
          <iframe
            key={run}
            ref={frame}
            src={src}
            title={title}
            // Scripts run, but with no origin: no cookies or storage, no top-level navigation, no popups or forms
            sandbox="allow-scripts allow-downloads allow-pointer-lock"
            allowFullScreen
            referrerPolicy="no-referrer"
            loading={hasPoster ? "eager" : "lazy"}
            height={sized ? height : undefined}
            onLoad={() => setLoaded(true)}
            className={cn(styles.frame, sizes[size], !sized && styles.pending, className)}
          />
          <ArtifactDock
            className={styles.dock}
            title={title}
            description={description}
            aboutHref={href}
            expanded={expanded}
            onToggle={() => toggle(!expanded)}
            onRestart={() => {
              setLoaded(false);
              setRun(run + 1);
            }}
          />
        </div>
      )}
      {hasPoster && expanded && !loaded && <Spinner className={styles.spinner} />}
      {hasPoster && !expanded && (
        // A card is the picture and this one button: it opens the artifact fullscreen, where its dock is
        <div className={styles.controls}>
          <button type="button" className={styles.control} aria-label={`Open ${title} fullscreen`} onClick={() => toggle(true)}>
            <Maximize2Icon />
          </button>
        </div>
      )}
    </div>
  );
}
