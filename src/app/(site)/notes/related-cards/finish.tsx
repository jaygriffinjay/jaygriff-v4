"use client";

import { createContext, useState } from "react";
import { PageBody } from "@/components/layout/PageBody";
import { EFFECTS, type Effect } from "./effects";
import styles from "./finish.module.css";

const SIZES = [2, 3, 4, 6, 8];

/** How the pictures are drawn: the effect, and how big its squares or dots are, in pixels */
export const Look = createContext<{ effect: Effect; size: number }>({ effect: "dotDither", size: 3 });

/** Switches how every picture under it is drawn */
export function Finish({ children }: { children: React.ReactNode }) {
  const [effect, setEffect] = useState<Effect>("dotDither");
  const [size, setSize] = useState(3);
  return (
    <Look value={{ effect, size }}>
      <div className={styles.switch}>
        <div className={styles.group} role="group" aria-label="Effect">
          {EFFECTS.map(({ id, name }) => (
            <button key={id} type="button" className={styles.pick} aria-pressed={effect === id} onClick={() => setEffect(id)}>
              {name}
            </button>
          ))}
        </div>
        <div className={styles.group} role="group" aria-label="Size of its squares or dots">
          {SIZES.map((px) => (
            <button key={px} type="button" className={styles.pick} aria-pressed={size === px} onClick={() => setSize(px)}>
              {px}px
            </button>
          ))}
        </div>
      </div>
      <PageBody>{children}</PageBody>
    </Look>
  );
}
