"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import styles from "./video-player.module.css";

/**
 * A video in a page: the browser's own player for now, styled to fit the column. Its attributes are HTML's: `controls`
 * for the reader's controls, and `autoPlay loop muted` for a GIF-like loop, which plays inline on iOS.
 *
 * React leaves `muted` out of server-rendered HTML, and browsers only autoplay video that's muted, so an autoplaying
 * video mutes itself and starts once it's on the page.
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
    />
  );
}
