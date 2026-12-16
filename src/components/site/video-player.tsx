"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import styles from "./video-player.module.css";

// Narrower than this, a video would be stretched to run edge to edge on a phone, so it stays in the column
const BLEED_MIN_WIDTH = 640;

/**
 * A video in a page: the browser's own player for now, styled to fit the column. Its attributes are HTML's: `controls`
 * for the reader's controls, and `autoPlay loop muted` for a GIF-like loop, which plays inline on iOS.
 *
 * React leaves `muted` out of server-rendered HTML, and browsers only autoplay video that's muted, so an autoplaying
 * video mutes itself and starts once it's on the page.
 *
 * On a phone, a large one runs edge to edge (data-bleed, in content.css), as an image does. Its size is only known
 * once its metadata loads, so until then it sits in the column.
 */
export function VideoPlayer({
  src,
  poster,
  controls,
  autoPlay,
  loop,
  muted,
  className,
}: {
  src: string;
  /** A picture shown until it plays */
  poster?: string;
  controls?: boolean;
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [large, setLarge] = useState(false);

  // its size, once known: on the element already if the metadata loaded before this ran, otherwise when it does
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const measure = () => setLarge(video.videoWidth >= BLEED_MIN_WIDTH);
    if (video.readyState >= HTMLMediaElement.HAVE_METADATA) measure();
    video.addEventListener("loadedmetadata", measure);
    return () => video.removeEventListener("loadedmetadata", measure);
  }, [src]);

  useEffect(() => {
    const video = ref.current;
    if (!video || !autoPlay) return;
    video.muted = true;
    // a browser that still refuses (data saver, say) leaves the first frame showing
    video.play().catch(() => {});
  }, [autoPlay]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      controls={controls}
      autoPlay={autoPlay}
      loop={loop}
      muted={muted || autoPlay}
      playsInline={autoPlay}
      preload="metadata"
      className={cn(styles.video, className)}
      data-bleed={large ? "" : undefined}
    />
  );
}
