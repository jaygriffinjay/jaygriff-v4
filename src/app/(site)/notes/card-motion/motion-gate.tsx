"use client";

import { createContext, useContext, useState, useSyncExternalStore } from "react";
import { Muted } from "@/components/typography";
import { Button } from "@/components/ui/button";
import styles from "./motion-gate.module.css";

const Moves = createContext(true);

/** Whether the rows move */
export const useMoves = () => useContext(Moves);

const QUERY = "(prefers-reduced-motion: reduce)";
const watch = (change: () => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
};

/** Holds the rows still for anyone whose system asks for less motion, and says so, with a button to play them anyway */
export function MotionGate({ children }: { children: React.ReactNode }) {
  const reduced = useSyncExternalStore(watch, () => window.matchMedia(QUERY).matches, () => false);
  const [play, setPlay] = useState(false);

  return (
    <Moves value={!reduced || play}>
      {reduced && (
        <div className={styles.bar}>
          <Button type="button" aria-pressed={play} onClick={() => setPlay(!play)}>
            {play ? "Hold still" : "Play the motion"}
          </Button>
          <Muted>
            {play
              ? "Playing on this page, though your system asks for less motion."
              : "Your system asks for less motion, so nothing here moves until you say so."}
          </Muted>
        </div>
      )}
      {children}
    </Moves>
  );
}
