"use client";

import { useContext, useEffect, useRef } from "react";
import { draw, type Effect, type Ramp, type Shape } from "./effects";
import { Look } from "./finish";
import styles from "./picture.module.css";

const shapes = new Map<string, Promise<Shape>>();

/** A picture's pixels, read once however many cards show it */
function shapeOf(src: string) {
  const known = shapes.get(src);
  if (known) return known;
  const reading = (async () => {
    const image = new Image();
    image.src = src;
    await image.decode();
    const { naturalWidth: width, naturalHeight: height } = image;
    const context = new OffscreenCanvas(width, height).getContext("2d")!;
    context.drawImage(image, 0, 0);
    return { width, height, data: context.getImageData(0, 0, width, height).data };
  })();
  shapes.set(src, reading);
  return reading;
}

/** A note's picture in its card's colours, in the effect the page's switch is on, unless it's given its own */
export function Picture({ src, ramp, effect: own }: { src: string; ramp: Ramp; effect?: Effect }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const look = useContext(Look);
  const effect = own ?? look.effect;
  const { size } = look;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let shape: Shape | null = null;
    let gone = false;
    const paint = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (shape && width) draw(canvas, shape, { effect, ramp, size, width, height });
    };
    // the site's mono font has to be in before letters can be drawn in it
    Promise.all([shapeOf(src), document.fonts.ready]).then(([read]) => {
      if (gone) return;
      shape = read;
      paint();
    });
    const observer = new ResizeObserver(paint);
    observer.observe(canvas);
    return () => {
      gone = true;
      observer.disconnect();
    };
  }, [src, ramp, effect, size]);

  return <canvas ref={ref} className={styles.picture} aria-hidden />;
}
