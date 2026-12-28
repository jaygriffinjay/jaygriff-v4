"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Spinner } from "@/components/ui/spinner";
import { artifactSandbox } from "@/lib/artifact-sandbox";
import { cn } from "@/lib/utils";
import { Fullscreen, FullscreenLayer } from "./fullscreen";
import styles from "./artifact.module.css";

const sizes = { sm: styles.sm, md: styles.md, lg: styles.lg };

// A reported height is capped, so a page that grows with its frame can't run away
const MAX_HEIGHT = 10000;
// The frame's border takes this much from the height set on it, so the page inside would otherwise be this short
const BORDER = 2;

/**
 * An HTML artifact shown in a frame inside a page, with its dock (see Fullscreen). The frame is sized once, to the
 * height the artifact reports after it loads, and can expand over the whole page.
 */
export function Artifact({
  src,
  title,
  description,
  size = "md",
  poster,
  href,
  onExpandedChange,
  fill,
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
  /** A picture standing in for the artifact, as in a card. With one, the picture itself opens the artifact fullscreen: no frame or dock is loaded until it's pressed, and minimizing removes them again. */
  poster?: React.ReactNode;
  /** The path of the artifact's own page, for the dock's About; left out on that page itself. */
  href?: string;
  /** Told when it expands and minimizes. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Fills the height of what holds it, its dock under it, rather than taking the height the artifact reports: in a
   * post's viewer, where the stage has a set size. */
  fill?: boolean;
  className?: string;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  // Whether the frame has loaded since it was last opened or restarted, so a spinner can cover a poster's wait
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      const { type, height } = event.data ?? {};
      if (type !== "jaygriff:size" || typeof height !== "number" || !Number.isFinite(height)) return;
      // Measured while expanded, a page would report the screen's height, not its own
      if (frame.current?.closest("[data-expanded]")) return;
      setHeight(Math.min(MAX_HEIGHT, Math.round(height) + BORDER));
      // The first report is the only one; the frame never resizes again
      window.removeEventListener("message", onMessage);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const sized = height !== null;
  const layer = useContext(FullscreenLayer);
  const spinner = poster !== undefined && expanded && !loaded && <Spinner className={styles.spinner} />;

  return (
    <>
      <Fullscreen
        title={title}
        description={description}
        href={href}
        poster={poster}
        fill={fill}
        onExpandedChange={(next) => {
          setExpanded(next);
          if (next) setLoaded(false);
          onExpandedChange?.(next);
        }}
        onRestart={() => setLoaded(false)}
      >
        {({ run }) => (
          <iframe
            // Restart mounts a new frame, which loads the artifact afresh
            key={run}
            ref={frame}
            src={src}
            title={title}
            sandbox={artifactSandbox(src)}
            allowFullScreen
            referrerPolicy="no-referrer"
            loading={poster !== undefined ? "eager" : "lazy"}
            height={sized ? height : undefined}
            onLoad={() => setLoaded(true)}
            data-expanded={expanded ? "" : undefined}
            data-fill={fill ? "" : undefined}
            className={cn(styles.frame, sizes[size], !sized && styles.pending, className)}
          />
        )}
      </Fullscreen>
      {layer ? createPortal(spinner, layer) : spinner}
    </>
  );
}
