"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import styles from "./hover-preview.module.css";

/**
 * A card's picture that plays a short video over itself while a mouse or pen hovers it. The video loads only on hover,
 * plays muted and looping, and fades in once it's playing; a press stops it, since a press opens something. Touch
 * screens, which have no hover, keep the picture. It plays under reduced motion too, since it plays only while pointed at.
 *
 * Wrap everything that lies over the picture too, such as an artifact's open button, so the hover reaches this.
 */
export function HoverPreview({
  src,
  children,
  className,
}: {
  /** The video's URL. */
  src: string;
  /** The picture it plays over. */
  children: React.ReactNode;
  className?: string;
}) {
  const [hovered, setHovered] = useState(false);
  const [playing, setPlaying] = useState(false);
  const stop = () => {
    setHovered(false);
    setPlaying(false);
  };

  return (
    <div
      className={cn(styles.preview, className)}
      onPointerEnter={(e) => {
        // Opening an artifact fullscreen swaps what's under the pointer, which counts as a new hover; it doesn't start
        // the video again behind it
        if (e.pointerType === "touch" || e.currentTarget.querySelector("[data-expanded]")) return;
        setHovered(true);
      }}
      onPointerLeave={stop}
      onPointerDown={stop}
    >
      {children}
      {hovered && (
        <video
          src={src}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
          onPlaying={() => setPlaying(true)}
          data-playing={playing || undefined}
          className={styles.video}
        />
      )}
    </div>
  );
}
