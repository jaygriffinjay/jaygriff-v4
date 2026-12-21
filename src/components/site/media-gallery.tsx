"use client";

import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeftIcon, ChevronRightIcon, PlayIcon } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import cloudflareImageLoader from "@/lib/cloudflare-image-loader";
import { cn } from "@/lib/utils";
import { Lightbox } from "./lightbox";
import { mosaic } from "./mosaic";
import styles from "./media-gallery.module.css";

/** One picture or video in a gallery, with its size when goatboat knows it. */
export type GalleryItem = {
  kind: "image" | "video";
  src: string;
  alt: string;
  /** An image's markdown title: under it in slides, and in the lightbox */
  caption?: string;
  width?: number;
  height?: number;
  /** A video's still frame, shown in the gallery */
  poster?: string;
};

// An item's shape, width over height, when its size is known
const shapeOf = (item: GalleryItem) => (item.width && item.height ? item.width / item.height : undefined);

/** A custom property for the module, as a style (the only thing `style` sets: a value worked out per item). */
const custom = (name: string, value: number | string) => ({ [name]: value }) as React.CSSProperties;

/**
 * Pictures and videos as a gallery, each opening the lightbox full screen, where you can swipe through them all. A body
 * writes one as <media-gallery> listing markdown images, <img>s and <video>s, and nothing about how they're laid out:
 *
 * - a mosaic, by default: rows filling the column, every picture in a row one height, arranged from the pictures'
 *   shapes alone (mosaic.ts), with a portrait beside two stacked landscapes where that fits;
 * - slides, with `slides`: one at a time, the next peeking in at the edge, stepped through with the arrows or a swipe,
 *   with its place and caption under it.
 *
 * Under the wide breakpoint, at the top level of a page's content, a mosaic runs edge to edge (data-bleed,
 * content.css).
 */
export function MediaGallery({
  items,
  slides = false,
  onOpen,
  className,
}: {
  items: GalleryItem[];
  slides?: boolean;
  /** What a click on an item does instead of opening the lightbox (a post on the home feed opens its viewer). */
  onOpen?: (index: number) => void;
  className?: string;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const opens = onOpen ?? setOpen;
  return (
    // a mosaic runs edge to edge on a phone; slides stay in the column, where the first lines up with the text
    <div className={cn(styles.gallery, className)} data-bleed={slides ? undefined : ""}>
      {slides ? <Slides items={items} onOpen={opens} /> : <Mosaic items={items} onOpen={opens} />}
      {!onOpen && <Lightbox items={items} index={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

/** An item on the page: a button that opens it in the lightbox, filled with its picture. */
function Tile({
  item,
  index,
  sizes,
  onOpen,
  className,
  style,
}: {
  item: GalleryItem;
  index: number;
  sizes: string;
  onOpen: (index: number) => void;
  className?: string;
  style?: React.CSSProperties;
}) {
  const picture = item.kind === "video" ? item.poster : item.src;
  return (
    <button
      type="button"
      className={cn(styles.tile, className)}
      style={style}
      aria-label={`Open ${item.alt || `item ${index + 1}`} full screen`}
      onClick={() => onOpen(index)}
    >
      {picture && item.width && item.height ? (
        <Image className={styles.picture} src={picture} alt={item.alt} width={item.width} height={item.height} sizes={sizes} />
      ) : picture ? (
        // with no size known, a plain img (next/image needs one), resized through the same loader
        // eslint-disable-next-line @next/next/no-img-element
        <img className={styles.picture} src={cloudflareImageLoader({ src: picture, width: 1080 })} alt={item.alt} />
      ) : (
        // a video with no still frame shows its first frame
        <video className={styles.picture} src={item.src} muted playsInline preload="metadata" />
      )}
      {item.kind === "video" && (
        <span className={styles.play} aria-hidden>
          <PlayIcon />
        </span>
      )}
    </button>
  );
}

/** The mosaic: rows of the items, each row's shape set so its items share one height across the column. */
function Mosaic({ items, onOpen }: { items: GalleryItem[]; onOpen: (index: number) => void }) {
  const rows = mosaic(items.map(shapeOf));
  // a tile is at most half the column wide, a third of a phone's on a narrow screen... or the whole of either, alone
  const sizes = (alone: boolean) => (alone ? "(min-width: 56rem) 60rem, 100vw" : "(min-width: 56rem) 30rem, 60vw");
  return (
    <div className={styles.mosaic}>
      {rows.map((row) => (
        <div key={row.cells[0].items[0]} className={styles.row} style={custom("--ratio", row.ratio)}>
          {row.cells.map((cell) =>
            cell.items.length === 1 ? (
              <Tile
                key={cell.items[0]}
                item={items[cell.items[0]]}
                index={cell.items[0]}
                sizes={sizes(row.cells.length === 1)}
                onOpen={onOpen}
                className={styles.cell}
                style={custom("--grow", cell.ratio)}
              />
            ) : (
              <div key={cell.items[0]} className={cn(styles.cell, styles.stack)} style={custom("--grow", cell.ratio)}>
                {cell.items.map((index, i) => (
                  <Tile
                    key={index}
                    item={items[index]}
                    index={index}
                    sizes={sizes(false)}
                    onOpen={onOpen}
                    className={styles.stacked}
                    // stacked items are as wide as each other, so each one's height goes with 1 over its shape
                    style={custom("--grow", 1 / cell.shapes[i])}
                  />
                ))}
              </div>
            ),
          )}
        </div>
      ))}
    </div>
  );
}

/**
 * Slides: one item at a time at its own shape, the next running on off the page, with arrows, its place and caption
 * under it. The strip starts at the column's left edge and runs on to the right past it: to the window's edge, or to a
 * rail beside the column (marked data-run-out-stop by the page's layout).
 */
function Slides({ items, onOpen }: { items: GalleryItem[]; onOpen: (index: number) => void }) {
  const column = useRef<HTMLDivElement>(null);
  // how far past the column's right edge the strip runs
  const [runOut, setRunOut] = useState(0);
  // each slide stops at the column's left edge, the last one too, rather than being pulled back to fill the strip
  const [viewport, api] = useEmblaCarousel({ align: "start", containScroll: false });
  const [current, setCurrent] = useState(0);

  // measure the room to the right of the column, as the column or the window changes size
  useEffect(() => {
    const element = column.current;
    if (!element) return;
    const measure = () => {
      const box = element.getBoundingClientRect();
      // a rail counts only when it's beside the column, not above or below it on a narrow screen
      const stops = [...document.querySelectorAll("[data-run-out-stop]")]
        .map((stop) => stop.getBoundingClientRect())
        .filter((stop) => stop.width > 0 && stop.left >= box.right)
        .map((stop) => stop.left);
      const edge = Math.min(document.documentElement.clientWidth, ...stops);
      setRunOut(Math.max(0, edge - box.right));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => {
    if (!api) return;
    const select = () => setCurrent(api.selectedScrollSnap());
    api.on("select", select);
    return () => {
      api.off("select", select);
    };
  }, [api]);

  const caption = items[current]?.caption;
  return (
    <div ref={column} style={custom("--run-out", `${runOut}px`)}>
      <div className={styles.slidesViewport} ref={viewport}>
        <div className={styles.slidesTrack}>
          {items.map((item, i) => (
            <Tile
              key={item.src + i}
              item={item}
              index={i}
              sizes="(min-width: 56rem) 52rem, 90vw"
              onOpen={onOpen}
              className={styles.slide}
              style={custom("--ratio", Math.min(Math.max(shapeOf(item) ?? 16 / 9, 0.6), 2.4))}
            />
          ))}
        </div>
      </div>
      <div className={styles.slidesBar}>
        <button
          type="button"
          className={styles.step}
          aria-label="Previous"
          disabled={current === 0}
          onClick={() => api?.scrollPrev()}
        >
          <ChevronLeftIcon aria-hidden />
        </button>
        <button
          type="button"
          className={styles.step}
          aria-label="Next"
          disabled={current === items.length - 1}
          onClick={() => api?.scrollNext()}
        >
          <ChevronRightIcon aria-hidden />
        </button>
        <span className={styles.count} aria-live="polite">
          {current + 1}/{items.length}
        </span>
        {caption && <span className={styles.caption}>{caption}</span>}
      </div>
    </div>
  );
}
