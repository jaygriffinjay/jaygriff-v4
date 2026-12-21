"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { PORTRAIT } from "@/lib/site-images";
import styles from "./own-words.module.css";

/**
 * Jay's own words on something, marked as his by his face: one line, with a chevron to open the rest in place, as
 * YouTube opens a video's summary. A click anywhere on it opens or closes it. `open` starts it open, for a share,
 * where the words are the point (/notes/signal-feed, /notes/one-feed).
 */
export function OwnWords({ children, open: startOpen = false }: { children: string; open?: boolean }) {
  const [open, setOpen] = useState(startOpen);
  return (
    <button
      type="button"
      className={styles.words}
      data-open={open ? "" : undefined}
      aria-expanded={open}
      onClick={() => setOpen(!open)}
    >
      <Image src={PORTRAIT} alt="Jay" width={48} height={48} className={styles.avatar} />
      <span className={styles.text}>{children}</span>
      <ChevronDown aria-hidden className={styles.chevron} />
    </button>
  );
}
