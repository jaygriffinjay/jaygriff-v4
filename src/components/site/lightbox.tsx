"use client";

import { Dialog } from "@base-ui/react/dialog";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import cloudflareImageLoader from "@/lib/cloudflare-image-loader";
import type { GalleryItem } from "./media-gallery";
import styles from "./lightbox.module.css";

// The widths a picture is offered at full screen; the browser picks one for the screen it's on
const WIDTHS = [640, 1080, 1920, 2560, 3840];

/** A src and srcset at Cloudflare-resized widths, for a library image; the file as it is for any other host. */
function fullScreen(src: string) {
  if (cloudflareImageLoader({ src, width: WIDTHS[0] }) === src) return { src };
  return {
    src: cloudflareImageLoader({ src, width: 1920 }),
    srcSet: WIDTHS.map((width) => `${cloudflareImageLoader({ src, width })} ${width}w`).join(", "),
    sizes: "100vw",
  };
}

/**
 * A gallery's items full screen, one at a time, from the one at `index`: swipe or drag between them, or the arrow
 * keys and buttons; its caption and place (3 / 8) under it. Escape, the close button or a click on the dark round it
 * closes it. A video plays here with its controls, and pauses when you move off it. Closed while `index` is null.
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
  return (
    <Dialog.Root open={index !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Popup className={styles.popup} aria-label="Gallery">
          {/* first, so it's what has focus when the viewer opens */}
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
  const [viewport, api] = useEmblaCarousel({ startIndex: start });
  const [current, setCurrent] = useState(start);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);

  // which item is showing, as the strip settles on one
  useEffect(() => {
    if (!api) return;
    const select = () => setCurrent(api.selectedScrollSnap());
    api.on("select", select);
    return () => {
      api.off("select", select);
    };
  }, [api]);

  // the arrow keys move between items, as the buttons do (Escape is the dialog's). Caught on the way down, before the
  // dialog or a focused control can use them
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") api?.scrollPrev();
      if (event.key === "ArrowRight") api?.scrollNext();
    };
    window.addEventListener("keydown", key, { capture: true });
    return () => window.removeEventListener("keydown", key, { capture: true });
  }, [api]);

  // a video stops when you move off it
  useEffect(() => {
    videos.current.forEach((video, i) => {
      if (video && i !== current) video.pause();
    });
  }, [current]);

  const item = items[current];
  return (
    <>
      <div className={styles.viewport} ref={viewport}>
        <div className={styles.track}>
          {items.map((one, i) => (
            <div key={one.src + i} className={styles.slide} aria-hidden={i !== current} inert={i !== current}>
              {one.kind === "video" ? (
                <video
                  ref={(el) => {
                    videos.current[i] = el;
                  }}
                  className={styles.media}
                  src={one.src}
                  poster={one.poster}
                  width={one.width}
                  height={one.height}
                  controls
                  playsInline
                  preload="metadata"
                />
              ) : (
                <img className={styles.media} alt={one.alt} width={one.width} height={one.height} {...fullScreen(one.src)} />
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
