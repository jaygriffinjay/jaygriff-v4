"use client";

import { Dialog } from "@base-ui/react/dialog";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeftIcon, ChevronRightIcon, XIcon, ZoomInIcon, ZoomOutIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import cloudflareImageLoader from "@/lib/cloudflare-image-loader";
import { cn } from "@/lib/utils";
import type { GalleryItem } from "./media-gallery";
import { MediaPlayer } from "./media-player";
import styles from "./lightbox.module.css";

// The widths a picture is offered at full screen; the browser picks one for the screen it's on
const WIDTHS = [640, 1080, 1920, 2560, 3840];

/**
 * A src and srcset at Cloudflare-resized widths, for a library image; the file as it is for any other host. `scale`
 * is how far it's zoomed: the browser fetches a larger copy as it grows.
 */
function fullScreen(src: string, scale = 1) {
  if (cloudflareImageLoader({ src, width: WIDTHS[0] }) === src) return { src };
  return {
    src: cloudflareImageLoader({ src, width: 1920 }),
    srcSet: WIDTHS.map((width) => `${cloudflareImageLoader({ src, width })} ${width}w`).join(", "),
    sizes: `${Math.ceil(scale) * 100}vw`,
  };
}

// The steps a picture zooms through, by the magnifier, a click, or + and −. The last is the most a
// picture zooms, however it's zoomed: enough to read a tall page screenshot, which fits the screen at about a sixth of
// its own size
const ZOOM_LEVELS = [1, 2, 4, 8];
const MAX_ZOOM = ZOOM_LEVELS.at(-1)!;

/** Zooms the picture showing in or out one step, about its middle; or with `all`, out all the way to fitting. */
type ZoomControl = (direction: 1 | -1, all?: boolean) => void;

/** How a picture is zoomed: its scale, and how far it's moved from its place (in pixels on the screen). */
type View = { scale: number; x: number; y: number };
const FIT: View = { scale: 1, x: 0, y: 0 };

/**
 * A gallery's items full screen, one at a time, from the one at `index`: swipe or drag between them, or the arrow
 * keys and buttons; its caption and place (3 / 8) under it. Escape, the close button or a click on the dark round it
 * closes it. A video plays here with its controls, and pauses when you move off it. A picture zooms (ZoomableImage):
 * pinch, or double-tap to fill the screen, on a phone; click or pinch the trackpad on a computer. Closed while `index` is null.
 *
 * It's a full-screen viewer, not a panel, so it's its own dialog rather than Panel (a drawer on a phone would cut a
 * picture short): a Base UI dialog, which keeps focus in it, locks the page's scroll and gives focus back on close.
 */
export function Lightbox({
  items,
  index,
  onClose,
}: {
  items: GalleryItem[];
  index: number | null;
  onClose: () => void;
}) {
  const popup = useRef<HTMLDivElement>(null);
  return (
    <Dialog.Root open={index !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        {/* the viewer itself has focus when it opens, not its first button, which would show its focus ring; the arrow
            keys and Escape work from there, and Tab reaches the buttons */}
        <Dialog.Popup ref={popup} className={styles.popup} aria-label="Gallery" initialFocus={popup}>
          <Dialog.Close className={styles.close} aria-label="Close">
            <XIcon aria-hidden />
          </Dialog.Close>
          {index !== null && <Slides items={items} start={index} />}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** The items side by side in a strip that swipes, starting at `start`, with the current one's caption and place. */
function Slides({ items, start }: { items: GalleryItem[]; start: number }) {
  // while the picture is zoomed in, a drag moves it around rather than on to the next one
  const zoomed = useRef(false);
  const [viewport, api] = useEmblaCarousel({
    startIndex: start,
    // the strip doesn't move at all with one item, nor for a zoomed picture, two fingers (a pinch) or a drag on a video's
    // controls (its seek bar or volume, marked data-no-swipe)
    watchDrag: (_, event) =>
      items.length > 1 &&
      !zoomed.current &&
      !("touches" in event && event.touches.length > 1) &&
      !(event.target instanceof Element && event.target.closest("[data-no-swipe]")),
  });
  const [current, setCurrent] = useState(start);
  // each item's slide, to find a video in it
  const slides = useRef<(HTMLDivElement | null)[]>([]);
  // the picture showing: whether it's at the most zoom, which turns the magnifier to −, and how to zoom it a step
  const [atMost, setAtMost] = useState(false);
  const zoom = useRef<ZoomControl | null>(null);

  // which item is showing, as the strip settles on one
  useEffect(() => {
    if (!api) return;
    const select = () => {
      setCurrent(api.selectedScrollSnap());
      // the new item isn't zoomed (the last one goes back to fitting the screen)
      zoomed.current = false;
      setAtMost(false);
      // a picture that's the one showing takes this over; a video has no zoom
      zoom.current = null;
    };
    api.on("select", select);
    return () => {
      api.off("select", select);
    };
  }, [api]);

  // the arrow keys move between items, as the buttons do (Escape is the dialog's), and + and − zoom a picture. Caught
  // on the way down, before the dialog or a focused control can use them; ← and → go no further, so a video with focus
  // doesn't skip as well (j and l skip it)
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") event.stopPropagation();
      if (event.key === "ArrowLeft") api?.scrollPrev();
      if (event.key === "ArrowRight") api?.scrollNext();
      if (event.key === "+" || event.key === "=") zoom.current?.(1);
      if (event.key === "-") zoom.current?.(-1);
    };
    window.addEventListener("keydown", key, { capture: true });
    return () => window.removeEventListener("keydown", key, { capture: true });
  }, [api]);

  // a video stops when you move off it
  useEffect(() => {
    slides.current.forEach((slide, i) => {
      if (i !== current) slide?.querySelector("video")?.pause();
    });
  }, [current]);

  const item = items[current];
  return (
    <>
      {/* data-zoom-room: a zoomed picture is moved within this */}
      <div className={styles.viewport} ref={viewport} data-zoom-room="">
        <div className={styles.track}>
          {items.map((one, i) => (
            <div
              key={one.src + i}
              ref={(el) => {
                slides.current[i] = el;
              }}
              className={styles.slide}
              aria-hidden={i !== current}
              inert={i !== current}
            >
              {one.kind === "video" ? (
                <MediaPlayer
                  src={one.src}
                  poster={one.poster}
                  width={one.width}
                  height={one.height}
                  label={one.alt || undefined}
                />
              ) : (
                <ZoomableImage
                  item={one}
                  active={i === current}
                  controlRef={zoom}
                  onZoom={(isZoomed, isAtMost) => {
                    zoomed.current = isZoomed;
                    setAtMost(isAtMost);
                  }}
                />
              )}
            </div>
          ))}
        </div>
      </div>
      <div className={styles.bar}>
        <span className={styles.count} aria-live="polite">
          {current + 1} / {items.length}
        </span>
        {item?.caption && <span className={styles.caption}>{item.caption}</span>}
      </div>
      {/* the magnifier, beside the close button, for a picture: + zooms in a step at a time, and at the most zoom it
          turns to −, back to fitting the screen. On a touch screen you pinch, so it's hidden */}
      {item?.kind === "image" &&
        (!atMost ? (
          <button type="button" className={styles.zoomButton} aria-label="Zoom in" onClick={() => zoom.current?.(1)}>
            <ZoomInIcon aria-hidden />
          </button>
        ) : (
          <button type="button" className={styles.zoomButton} aria-label="Zoom out" onClick={() => zoom.current?.(-1, true)}>
            <ZoomOutIcon aria-hidden />
          </button>
        ))}
      {items.length > 1 && (
        <>
          <button
            type="button"
            className={styles.prev}
            aria-label="Previous"
            disabled={current === 0}
            onClick={() => api?.scrollPrev()}
          >
            <ChevronLeftIcon aria-hidden />
          </button>
          <button
            type="button"
            className={styles.next}
            aria-label="Next"
            disabled={current === items.length - 1}
            onClick={() => api?.scrollNext()}
          >
            <ChevronRightIcon aria-hidden />
          </button>
        </>
      )}
    </>
  );
}

/**
 * A picture that zooms and pans. On a phone, as on an iPhone: pinch, moving the fingers together to move it as it
 * zooms; double-tap to fill the screen about the tap, and again to fit it; one finger moves it while zoomed. On a
 * computer: click to zoom in a step at the pointer (from the most zoom, back to fitting), drag to move it, pinch the
 * trackpad (or ctrl and scroll) to zoom, scroll to move it; or the viewer's magnifier, + and −. It can't be moved past
 * its edges, and goes back to fitting the screen when
 * you move to another item. While it's the one showing, `onZoom` tells the viewer whether it's zoomed in (so a drag can
 * move it instead of the strip) and all the way (for the magnifier), and `controlRef` is how the viewer zooms it a step.
 */
function ZoomableImage({
  item,
  active,
  onZoom,
  controlRef,
}: {
  item: GalleryItem;
  active: boolean;
  onZoom: (zoomedIn: boolean, atMost: boolean) => void;
  controlRef: React.RefObject<ZoomControl | null>;
}) {
  const picture = useRef<HTMLImageElement>(null);
  const [view, setView] = useState<View>(FIT);
  // the view as of now, for handlers between renders
  const now = useRef<View>(FIT);
  // while a finger or the pointer moves it, it follows with no easing
  const [moving, setMoving] = useState(false);
  // the fingers or pointer on it, by id, where they are now
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  // where a gesture started: the view then, the picture's place then, the pointers' middle and their spread
  const gesture = useRef<{
    view: View;
    place: { cx: number; cy: number };
    x: number;
    y: number;
    spread: number;
  } | null>(null);
  // whether the pointer moved since it went down (so letting go isn't a click), what pressed it, and the last tap
  const moved = useRef(false);
  // whether this touch has been a pinch: the finger left down as the other lifts doesn't move the picture, or each pinch
  // would end by dragging it a little the way that finger slides off
  const pinched = useRef(false);
  const kind = useRef("mouse");
  const lastTap = useRef({ time: 0, x: 0, y: 0 });

  const show = (next: View) => {
    now.current = next;
    setView(next);
  };

  // where the picture sits unzoomed: centred in its place, at its laid-out size. Read from the layout, which zooming
  // doesn't change, not from where it's drawn, which lags behind a pinch by a frame or more
  const base = () => {
    const image = picture.current!;
    const place = image.parentElement!.getBoundingClientRect();
    return {
      cx: place.left + place.width / 2,
      cy: place.top + place.height / 2,
      w: image.offsetWidth,
      h: image.offsetHeight,
    };
  };

  // a view kept within bounds: between fitting and the most zoom, and moved only so far that, along each side, the
  // picture still covers the viewer's room for it (above the caption bar) where it's larger than the room, and stays
  // inside it where it's smaller; either way it's not snapped anywhere, so a pinch stays under the fingers
  const bound = (scale: number, x: number, y: number): View => {
    scale = Math.min(Math.max(scale, 1), MAX_ZOOM);
    if (scale === 1) return FIT;
    const { cx, cy, w, h } = base();
    const room = picture.current!.closest("[data-zoom-room]")!.getBoundingClientRect();
    const along = (t: number, centre: number, size: number, start: number, length: number) => {
      const half = (size * scale) / 2;
      // the moves that put its near edge at the room's near edge, and its far edge at the far one
      const near = start - centre + half;
      const far = start + length - centre - half;
      return Math.min(Math.max(t, Math.min(near, far)), Math.max(near, far));
    };
    return { scale, x: along(x, cx, w, room.left, room.width), y: along(y, cy, h, room.top, room.height) };
  };

  // zoom to `scale`, keeping the point of the picture under (px, py) where it is, or moving it to `to` (a pinch's
  // fingers, moving together): from `from`, the view now unless a gesture says otherwise, with the picture's place
  // where it was then (`then`). The place can move during a gesture, when the strip a first finger started to swipe
  // springs back as a second lands, so which point was under (px, py) is worked out from where the place was, and
  // where to draw it from where the place is now
  const zoomAt = (
    px: number,
    py: number,
    scale: number,
    from = now.current,
    then: { cx: number; cy: number } = base(),
    to = { x: px, y: py },
  ) => {
    // the zoom is held to its limits first, so where the picture goes is worked out for the zoom it's drawn at: a pinch
    // past the most zoom then leaves it as it is, rather than moving it for a zoom it never reaches
    scale = Math.min(Math.max(scale, 1), MAX_ZOOM);
    const { cx, cy } = base();
    const dx = (px - then.cx - from.x) / from.scale;
    const dy = (py - then.cy - from.y) / from.scale;
    show(bound(scale, to.x - cx - scale * dx, to.y - cy - scale * dy));
  };

  // the next of ZOOM_LEVELS above the zoom now, or none at the most zoom
  const nextLevel = () => ZOOM_LEVELS.find((level) => level > now.current.scale + 0.01);

  // a click steps in at that point, as the magnifier does, and from the most zoom back to fitting
  const clickZoom = (x: number, y: number) => {
    const next = nextLevel();
    if (next) zoomAt(x, y, next);
    else show(FIT);
  };

  // a double tap, as on an iPhone: zoomed in at all, back to fitting; fitting, zoomed until the picture fills the
  // viewer's room for it across its other side (a tall page screenshot the width, a wide picture on an upright phone
  // the height), about the tap. A picture already about the room's shape, which filling would hardly zoom, zooms a step
  const tapZoom = (x: number, y: number) => {
    if (now.current.scale > 1) return show(FIT);
    const { w, h } = base();
    const room = picture.current!.closest("[data-zoom-room]")!.getBoundingClientRect();
    const fill = Math.max(room.width / w, room.height / h);
    zoomAt(x, y, fill < 1.25 ? ZOOM_LEVELS[1] : fill);
  };

  // one step along ZOOM_LEVELS, in or out, about the middle of the room for it (or straight back to fitting)
  const step: ZoomControl = (direction, all) => {
    const { scale } = now.current;
    const next = all
      ? 1
      : direction > 0
        ? (nextLevel() ?? MAX_ZOOM)
        : (ZOOM_LEVELS.findLast((level) => level < scale - 0.01) ?? 1);
    if (next === 1) return show(FIT);
    const room = picture.current!.closest("[data-zoom-room]")!.getBoundingClientRect();
    zoomAt(room.left + room.width / 2, room.top + room.height / 2, next);
  };

  // the viewer is told whether it's zoomed in and whether all the way (only those, so a pinch doesn't redraw the whole
  // strip at every step), and given its step, while it's the one showing; it fits again once it's not
  const zoomedIn = view.scale > 1;
  const atMost = view.scale >= MAX_ZOOM - 0.01;
  useEffect(() => {
    if (active) onZoom(zoomedIn, atMost);
  }, [active, onZoom, zoomedIn, atMost]);
  useEffect(() => {
    if (active) controlRef.current = step;
  });
  // back to fitting once it's not the one showing: the view as it renders, and the copy handlers read after it
  const [wasActive, setWasActive] = useState(active);
  if (active !== wasActive) {
    setWasActive(active);
    if (!active) setView(FIT);
  }
  useEffect(() => {
    if (!active) now.current = FIT;
  }, [active]);

  // how much detail to fetch: the most it's been zoomed, rounded up, and only once it's settled, so the browser
  // doesn't swap in a larger copy in the middle of a pinch, nor a smaller one when it zooms back out
  const [detail, setDetail] = useState(1);
  if (!moving && Math.ceil(view.scale) > detail) setDetail(Math.ceil(view.scale));

  // a trackpad pinch (which browsers send as a scroll with ctrl) zooms; a scroll moves it while zoomed. Listened to by
  // hand so it can stop the page from zooming
  useEffect(() => {
    const element = picture.current?.parentElement;
    if (!element) return;
    let settle: ReturnType<typeof setTimeout>;
    const wheel = (event: WheelEvent) => {
      const { scale, x, y } = now.current;
      if (!event.ctrlKey && scale === 1) return;
      event.preventDefault();
      setMoving(true);
      clearTimeout(settle);
      settle = setTimeout(() => setMoving(false), 150);
      if (event.ctrlKey) zoomAt(event.clientX, event.clientY, scale * Math.exp(-event.deltaY * 0.01));
      else show(bound(scale, x - event.deltaX, y - event.deltaY));
    };
    element.addEventListener("wheel", wheel, { passive: false });
    return () => {
      element.removeEventListener("wheel", wheel);
      clearTimeout(settle);
    };
  });

  // the browser's own pinch-zoom of the page is kept out, so only the picture zooms: touch-action (the module) should
  // be enough, but Safari may still zoom the page for a pinch unless its touches and its gesture events are cancelled
  useEffect(() => {
    const element = picture.current?.parentElement;
    if (!element) return;
    const pinch = (event: TouchEvent) => {
      if (event.touches.length > 1) event.preventDefault();
    };
    const gesture = (event: Event) => event.preventDefault();
    element.addEventListener("touchmove", pinch, { passive: false });
    element.addEventListener("gesturestart", gesture);
    element.addEventListener("gesturechange", gesture);
    return () => {
      element.removeEventListener("touchmove", pinch);
      element.removeEventListener("gesturestart", gesture);
      element.removeEventListener("gesturechange", gesture);
    };
  }, []);

  // a gesture starts again from here, with the pointers down now: one moves it, two pinch it
  const restart = () => {
    const points = [...pointers.current.values()];
    if (!points.length) return (gesture.current = null);
    const x = points.reduce((sum, p) => sum + p.x, 0) / points.length;
    const y = points.reduce((sum, p) => sum + p.y, 0) / points.length;
    const spread = points.length > 1 ? Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) : 0;
    gesture.current = { view: now.current, place: base(), x, y, spread };
  };

  const down = (event: React.PointerEvent) => {
    kind.current = event.pointerType;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 1) {
      moved.current = false;
      pinched.current = false;
    } else {
      // a second finger: a pinch, which follows the fingers from its very first step
      pinched.current = true;
      setMoving(true);
    }
    restart();
  };

  const move = (event: React.PointerEvent) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const start = gesture.current;
    if (!start) return;
    const points = [...pointers.current.values()];
    const x = points.reduce((sum, p) => sum + p.x, 0) / points.length;
    const y = points.reduce((sum, p) => sum + p.y, 0) / points.length;
    if (Math.hypot(x - start.x, y - start.y) > 4) moved.current = true;
    if (points.length > 1 && start.spread) {
      // a pinch: the picture grows with the fingers' spread, and the point that was between them when they came down
      // stays between them, so moving them together moves the picture too
      moved.current = true;
      setMoving(true);
      const spread = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
      zoomAt(start.x, start.y, start.view.scale * (spread / start.spread), start.view, start.place, { x, y });
    } else if (start.view.scale > 1 && moved.current && !pinched.current) {
      // zoomed in, one finger or the pointer moves it
      setMoving(true);
      show(bound(start.view.scale, start.view.x + x - start.x, start.view.y + y - start.y));
    }
  };

  const up = (event: React.PointerEvent) => {
    if (!pointers.current.delete(event.pointerId)) return;
    restart();
    if (pointers.current.size) return;
    setMoving(false);
    // a finger's second tap in a row, close to the first: fill the screen there, or back to fitting
    if (event.pointerType !== "mouse" && !moved.current) {
      const tap = { time: event.timeStamp, x: event.clientX, y: event.clientY };
      const last = lastTap.current;
      if (tap.time - last.time < 300 && Math.hypot(tap.x - last.x, tap.y - last.y) < 30) {
        tapZoom(tap.x, tap.y);
        lastTap.current = { time: 0, x: 0, y: 0 };
      } else lastTap.current = tap;
    }
  };

  // a click zooms in a step at the pointer (or back out, at the most zoom); not after a drag, nor from a finger (that's
  // the double tap)
  const click = (event: React.MouseEvent) => {
    if (kind.current !== "mouse" || moved.current) return;
    clickZoom(event.clientX, event.clientY);
  };

  return (
    <div
      className={styles.zoom}
      data-zoomed={zoomedIn || undefined}
      data-moving={moving || undefined}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onClick={click}
    >
      {/* a plain img: its sizes (fullScreen) grow with the zoom to fetch a sharper copy, which next/image can't do */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={picture}
        className={cn(styles.media, styles.zoomable)}
        alt={item.alt}
        width={item.width}
        height={item.height}
        draggable={false}
        style={{ "--x": `${view.x}px`, "--y": `${view.y}px`, "--scale": view.scale } as React.CSSProperties}
        {...fullScreen(item.src, detail)}
      />
    </div>
  );
}
