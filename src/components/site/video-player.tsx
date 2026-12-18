"use client";

import { useEffect, useRef, useState } from "react";
import type { ImageAlign } from "@/components/site/content-image";
import { MediaPlayer } from "@/components/site/media-player";
import { cn } from "@/lib/utils";
import styles from "./video-player.module.css";

// Narrower than this, a video would be stretched to run edge to edge on a phone, so it stays in the column
const BLEED_MIN_WIDTH = 640;

/**
 * A video in a page, styled to fit the column, and centred in it when narrower unless `align` says left or right, as an
 * image is. Its other attributes are HTML's: `controls` for the reader's controls, and `autoPlay loop muted` for a
 * GIF-like loop, which plays inline on iOS. One with controls that doesn't play by itself is the site's own player
 * (MediaPlayer), `label` its alt text; anything else is the plain video element below.
 *
 * React leaves `muted` out of server-rendered HTML, and browsers only autoplay video that's muted, so an autoplaying
 * video mutes itself and starts once it's on the page.
 *
 * On a phone, a large one runs edge to edge (data-bleed, in content.css), as an image does. Give `width` and `height`
 * when known (a library file's, which goatboat sends with a body): it then holds its shape before it loads, so the text
 * doesn't jump, and is drawn edge to edge from the start. Without them, its size is only known once its metadata loads,
 * so until then it sits in the column.
 */
export function VideoPlayer({
  src,
  poster,
  width,
  height,
  controls,
  autoPlay,
  loop,
  muted,
  align = "center",
  label,
  className,
}: {
  src: string;
  /** What the video is, for a screen reader (the library's alt text); used by the site's player */
  label?: string;
  /** A picture shown until it plays */
  poster?: string;
  width?: number;
  height?: number;
  /** Where one narrower than the column sits in it, as for an image */
  align?: ImageAlign;
  controls?: boolean;
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [large, setLarge] = useState(width !== undefined && width >= BLEED_MIN_WIDTH);

  // with no size given, its size once known: on the element already if the metadata loaded before this ran, otherwise
  // when it does
  useEffect(() => {
    const video = ref.current;
    if (!video || width !== undefined) return;
    const measure = () => setLarge(video.videoWidth >= BLEED_MIN_WIDTH);
    if (video.readyState >= HTMLMediaElement.HAVE_METADATA) measure();
    video.addEventListener("loadedmetadata", measure);
    return () => video.removeEventListener("loadedmetadata", measure);
  }, [src, width]);

  useEffect(() => {
    const video = ref.current;
    if (!video || !autoPlay) return;
    video.muted = true;
    // a browser that still refuses (data saver, say) leaves the first frame showing
    video.play().catch(() => {});
  }, [autoPlay]);

  if (controls && !autoPlay)
    return (
      <MediaPlayer
        src={src}
        poster={poster}
        width={width}
        height={height}
        loop={loop}
        align={align}
        label={label || undefined}
        className={className}
      />
    );

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      // the attributes give the browser its shape before it loads; the module scales it down to the column
      width={width}
      height={height}
      controls={controls}
      autoPlay={autoPlay}
      loop={loop}
      muted={muted || autoPlay}
      playsInline={autoPlay}
      preload="metadata"
      className={cn(styles.video, className)}
      data-bleed={large ? "" : undefined}
      data-align={align}
    />
  );
}
