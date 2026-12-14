"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Where the window is and how big, in pixels from the top left of the browser window */
export type Frame = { x: number; y: number; width: number; height: number };

/** An edge or corner to resize from: n, s, e, w and the four corners */
export type Edge = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

export const EDGES: Edge[] = ["n", "s", "e", "w", "ne", "nw", "se", "sw"];

// The least a window can be: enough for a title bar, a toolbar and a few lines
const MIN_WIDTH = 360;
const MIN_HEIGHT = 240;
// How much of the title bar has to stay on screen, so the window can always be grabbed again
const KEEP_VISIBLE = 96;
const TITLE_BAR = 40;

/** Pulls a frame back onto the screen: never bigger than the browser window, and never so far off it that the title bar is lost */
function clamp(frame: Frame): Frame {
  const width = Math.max(MIN_WIDTH, Math.min(frame.width, window.innerWidth));
  const height = Math.max(MIN_HEIGHT, Math.min(frame.height, window.innerHeight));
  const x = Math.min(Math.max(frame.x, KEEP_VISIBLE - width), window.innerWidth - KEEP_VISIBLE);
  const y = Math.min(Math.max(frame.y, 0), window.innerHeight - TITLE_BAR);
  return { x, y, width, height };
}

// A maximized window's margin from the browser window's edges
const MAXIMIZED_MARGIN = 8;

/** The frame of a maximized window: the whole browser window, less a small margin all round */
const maximizedFrame = (): Frame => ({
  x: MAXIMIZED_MARGIN,
  y: MAXIMIZED_MARGIN,
  width: window.innerWidth - 2 * MAXIMIZED_MARGIN,
  height: window.innerHeight - 2 * MAXIMIZED_MARGIN,
});

const storageKeyFor = (key: string) => `window:${key}`;

/**
 * The frame kept for a window, fitted to the browser window as it is now (it may have been kept on a bigger screen). A
 * window kept maximized opens maximized, with the frame to restore to. Nothing kept, or nothing readable: no frame
 */
function load(storageKey?: string): { frame: Frame | null; restore: Frame | null } {
  if (!storageKey || typeof window === "undefined") return { frame: null, restore: null };
  try {
    const kept = JSON.parse(localStorage.getItem(storageKeyFor(storageKey)) ?? "null") as {
      frame: Frame;
      restore: Frame | null;
    } | null;
    if (!kept?.frame) return { frame: null, restore: null };
    return kept.restore
      ? { frame: maximizedFrame(), restore: clamp(kept.restore) }
      : { frame: clamp(kept.frame), restore: null };
  } catch {
    return { frame: null, restore: null };
  }
}

/**
 * Moving, resizing and maximizing for a Window. Until it's moved, resized or maximized the window keeps the place its
 * CSS gives it (sized from the screen, above centre); from then on it has a frame of its own, set on it as custom
 * properties. Dragging the title bar moves it; dragging an edge or corner resizes it, down to a least size; and it's
 * kept where its title bar can be grabbed, then and whenever the browser window changes size. Double-clicking the title
 * bar maximizes it, and again restores it to the size and place it had.
 *
 * With a `storageKey`, the size and place it's left at, maximized or not, are kept in localStorage, so the next window
 * with that key opens there; `reset` forgets them and puts it back in its first place.
 */
export function useWindowFrame(storageKey?: string) {
  const [saved] = useState(() => load(storageKey));
  const [frame, setFrame] = useState<Frame | null>(saved.frame);
  // While maximized: the frame to go back to. Null when it isn't maximized
  const [restore, setRestore] = useState<Frame | null>(saved.restore);
  const maximized = restore !== null;
  const elementRef = useRef<HTMLDivElement | null>(null);

  // Keep where it's left. Written as it changes, even mid-drag: a small write, and nothing is lost if the page goes
  useEffect(() => {
    if (!storageKey) return;
    try {
      if (frame) localStorage.setItem(storageKeyFor(storageKey), JSON.stringify({ frame, restore }));
    } catch {
      // storage full or turned off: the window just won't be remembered
    }
  }, [storageKey, frame, restore]);

  /** Forgets where the window was left and puts it back in its first place */
  const reset = useCallback(() => {
    setFrame(null);
    setRestore(null);
    if (!storageKey) return;
    try {
      localStorage.removeItem(storageKeyFor(storageKey));
    } catch {
      // nothing kept to forget
    }
  }, [storageKey]);

  // Keep it on screen as the browser window changes size, shrinking it if it has to; a maximized one keeps filling it
  useEffect(() => {
    if (!frame) return;
    const onResize = () =>
      setFrame((current) => (maximized ? maximizedFrame() : current ? clamp(current) : current));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [frame, maximized]);

  /** The window's box on the screen right now */
  const currentBox = (): Frame | null => {
    const box = elementRef.current?.getBoundingClientRect();
    return box ? { x: box.left, y: box.top, width: box.width, height: box.height } : null;
  };

  /** Maximizes the window, or restores the size and place it had before */
  const toggleMaximize = useCallback(() => {
    if (restore) {
      setFrame(restore);
      setRestore(null);
      return;
    }
    const box = currentBox();
    if (!box) return;
    setRestore(box);
    setFrame(maximizedFrame());
  }, [restore]);

  /**
   * Follows the pointer from a press until it's let go, from the frame as it was at the press (or `from`, for a
   * maximized window coming back to its own size). Nothing changes until the pointer has really moved, so a click,
   * or the first click of a double-click, leaves the window as it is. Moving or resizing a maximized window leaves it
   * un-maximized
   */
  const track = useCallback((
    event: React.PointerEvent,
    apply: (start: Frame, dx: number, dy: number) => Frame,
    from?: Frame,
  ) => {
    const box = currentBox();
    if (event.button !== 0 || !box) return;
    // also keeps text from being selected as the pointer crosses the page
    event.preventDefault();
    const start = from ?? box;
    const origin = { x: event.clientX, y: event.clientY };
    const target = event.currentTarget as HTMLElement;
    target.setPointerCapture(event.pointerId);

    let moving = false;
    const move = (e: PointerEvent) => {
      const dx = e.clientX - origin.x;
      const dy = e.clientY - origin.y;
      if (!moving) {
        if (Math.hypot(dx, dy) < 4) return;
        moving = true;
        setRestore(null);
      }
      setFrame(clamp(apply(start, dx, dy)));
    };
    const end = () => {
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", end);
      target.removeEventListener("pointercancel", end);
    };
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", end);
    target.addEventListener("pointercancel", end);
  }, []);

  /**
   * For the title bar: a press anywhere on it but its buttons moves the window. A maximized window comes back to its
   * own size as it's dragged, under the pointer at the same share of its width, as on macOS and Windows
   */
  const onMoveStart = useCallback(
    (event: React.PointerEvent) => {
      if ((event.target as HTMLElement).closest("button, a, input")) return;
      const box = currentBox();
      const from =
        restore && box
          ? {
              ...restore,
              x: event.clientX - ((event.clientX - box.x) / box.width) * restore.width,
              y: box.y,
            }
          : undefined;
      track(event, (start, dx, dy) => ({ ...start, x: start.x + dx, y: start.y + dy }), from);
    },
    [track, restore],
  );

  /** For the title bar: a double-click anywhere on it but its buttons maximizes the window, or restores it */
  const onTitleDoubleClick = useCallback(
    (event: React.MouseEvent) => {
      if ((event.target as HTMLElement).closest("button, a, input")) return;
      toggleMaximize();
    },
    [toggleMaximize],
  );

  /** For an edge or corner: a press there resizes the window from that side, the opposite side staying put */
  const onResizeStart = useCallback(
    (edge: Edge) => (event: React.PointerEvent) =>
      track(event, (start, dx, dy) => {
        let { x, y, width, height } = start;
        if (edge.includes("e")) width = Math.max(MIN_WIDTH, start.width + dx);
        if (edge.includes("s")) height = Math.max(MIN_HEIGHT, start.height + dy);
        if (edge.includes("w")) {
          width = Math.max(MIN_WIDTH, start.width - dx);
          x = start.x + start.width - width;
        }
        if (edge.includes("n")) {
          height = Math.max(MIN_HEIGHT, start.height - dy);
          y = start.y + start.height - height;
        }
        return { x, y, width, height };
      }),
    [track],
  );

  // The frame as custom properties for the window's CSS, once it has one
  const style = frame
    ? ({
        "--window-x": `${frame.x}px`,
        "--window-y": `${frame.y}px`,
        "--window-width": `${frame.width}px`,
        "--window-height": `${frame.height}px`,
      } as React.CSSProperties)
    : undefined;

  return {
    elementRef,
    placed: frame !== null,
    maximized,
    style,
    onMoveStart,
    onResizeStart,
    onTitleDoubleClick,
    reset,
  };
}
