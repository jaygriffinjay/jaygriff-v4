"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import styles from "./hover-preview.module.css";

/**
 * A card's picture that plays a short video over itself while a mouse or pen hovers it. The video loads only on hover,
 * plays muted and looping, and fades in once it's playing. Touch screens, which have no hover, keep the picture, and so
 * does anyone who asks for less motion.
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

  return (
    <div
      className={cn(styles.preview, className)}
      onPointerEnter={(e) => e.pointerType !== "touch" && setHovered(true)}
      onPointerLeave={() => {
        setHovered(false);
        setPlaying(false);
      }}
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
