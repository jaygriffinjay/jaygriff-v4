"use client";

import { useLayoutEffect, useRef, useState } from "react";
import NextLink from "next/link";
import { Cloud } from "lucide-react";
import { noteTagHref } from "@/lib/page-href";
import { cn } from "@/lib/utils";
import { Fullscreen } from "./fullscreen";
import styles from "./tag-cloud.module.css";

export type TagCount = { tag: string; count: number };

/** What a cloud's tags are on: the word for one and many, and where a tag leads (the page that lists them, filtered). */
const KINDS = {
  notes: { one: "note", many: "notes", href: noteTagHref },
  artifacts: {
    one: "artifact",
    many: "artifacts",
    href: (tag?: string) => (tag ? `/artifacts?tag=${encodeURIComponent(tag)}` : "/artifacts"),
  },
};
export type TagKind = keyof typeof KINDS;

/** A button that opens the tag cloud fullscreen, with the dock; picking a tag minimizes it and shows what carries it. */
export function TagCloudButton({ tags, kind, className }: { tags: TagCount[]; kind: TagKind; className?: string }) {
  const { one, many, href } = KINDS[kind];
  return (
    <div className={cn(styles.opener, className)}>
      <Fullscreen
        title="Tag cloud"
        description={`Every ${one} tag, each one's area matching how many ${many} carry it.`}
        more={{ label: `All ${many}`, href: href() }}
        poster={
          <span className={styles.button}>
            <Cloud aria-hidden className={styles.buttonIcon} />
            Tag cloud
          </span>
        }
      >
        {({ run, minimize }) => <TagCloud key={run} tags={tags} kind={kind} onPick={minimize} />}
      </Fullscreen>
    </div>
  );
}

// Readable floor: no tag's text drawn smaller than this, so a tag used once can still be read
const MIN_FONT = 10;
// How much of the box the tags fill in all, before gaps: well under half, so there's room for many more tags
const FILL = 0.2;
// Room kept clear between tags, and at the box's edges
const GAP = 5;
const EDGE = 16;
// A tag's shape in em, matching the module: padding around the text, the space before the count, and the count's size
const PAD_X = 0.5;
const PAD_Y = 0.32;
const LINE = 1;
const COUNT_GAP = 0.3;
const COUNT_SIZE = 0.55;

type Rect = { x: number; y: number; w: number; h: number };
type Placed = TagCount & Rect & { font: number };

const overlaps = (a: Rect, b: Rect) =>
  a.x < b.x + b.w + GAP && b.x < a.x + a.w + GAP && a.y < b.y + b.h + GAP && b.y < a.y + a.h + GAP;

/**
 * Places every tag on a spiral out from the centre, biggest first, each at the first spot where it overlaps nothing,
 * Null if one doesn't fit, so the caller can shrink them all and try again.
 */
function place(boxes: Placed[], W: number, H: number) {
  const placed: Placed[] = [];
  // The spiral is stretched to the box's shape, so the cloud fills it rather than a circle in it
  const sx = Math.max(1, W / H);
  const sy = Math.max(1, H / W);
  for (const b of boxes) {
    let spot: Rect | null = null;
    for (let t = 0; t < 4000 && !spot; t += 0.12) {
      const r = 2.2 * t;
      const x = W / 2 + r * Math.cos(t) * sx - b.w / 2;
      const y = H / 2 + r * Math.sin(t) * sy - b.h / 2;
      if (x < EDGE || y < EDGE || x + b.w > W - EDGE || y + b.h > H - EDGE) {
        if (r * Math.min(sx, sy) > Math.max(W, H)) break;
        continue;
      }
      const c = { x, y, w: b.w, h: b.h };
      if (!placed.some((p) => overlaps(c, p))) spot = c;
    }
    if (!spot) return null;
    placed.push({ ...b, ...spot });
  }
  return placed;
}

/**
 * Sizes every tag so its whole box, name and count, covers `unit` px² per use, however long its name, then lays them
 * out, shrinking the unit until they all fit the box. `em` gives a text's width in em in the cloud's font.
 */
function layout(tags: TagCount[], W: number, H: number, em: (text: string, weight: number) => number) {
  const shapes = tags.map((t) => ({
    ...t,
    w: em(t.tag, 600) + COUNT_GAP + em(String(t.count), 500) * COUNT_SIZE + 2 * PAD_X,
    h: LINE + 2 * PAD_Y,
  }));
  const notes = shapes.reduce((n, t) => n + Math.max(t.count, 1), 0);
  let unit = (FILL * W * H) / Math.max(notes, 1);
  for (let attempt = 0; attempt < 40; attempt++) {
    const boxes = shapes
      .map((t) => {
        // f² × w × h = unit × count, so f = √(unit × count ÷ (w × h)); a tag with no notes gets one note's area
        const font = Math.max(MIN_FONT, Math.sqrt((unit * Math.max(t.count, 1)) / (t.w * t.h)));
        return { ...t, font, x: 0, y: 0, w: font * t.w, h: font * t.h };
      })
      .sort((a, b) => b.w * b.h - a.w * a.h);
    const placed = place(boxes, W, H);
    if (placed) return placed;
    unit *= 0.9;
  }
  return [];
}

/**
 * Every tag of one kind (notes or artifacts), sized by how many carry it: each tag's box, name and count together,
 * covers the same area per use, so a long name isn't made to look bigger than a short one. Laid out to fill its box,
 * so it's meant for Fullscreen; each tag links to what carries it.
 */
export function TagCloud({ tags, kind, onPick }: { tags: TagCount[]; kind: TagKind; onPick?: () => void }) {
  const { one, many, href } = KINDS[kind];
  const box = useRef<HTMLDivElement>(null);
  const [placed, setPlaced] = useState<Placed[]>([]);

  // Measured in the browser, so laid out after the box has its size, and again whenever it changes
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ctx = document.createElement("canvas").getContext("2d");
    const family = getComputedStyle(el).fontFamily;
    const em = (text: string, weight: number) => {
      if (!ctx) return text.length * 0.6;
      ctx.font = `${weight} 100px ${family}`;
      return ctx.measureText(text).width / 100;
    };
    const draw = () => setPlaced(layout(tags, el.clientWidth, el.clientHeight, em));
    draw();
    // A late font changes every width
    document.fonts.ready.then(draw);
    const observer = new ResizeObserver(draw);
    observer.observe(el);
    return () => observer.disconnect();
  }, [tags]);

  const max = Math.max(1, ...tags.map((t) => t.count));

  return (
    <div ref={box} className={styles.cloud}>
      <ul className={styles.list} aria-label={`${one} tags`}>
        {placed.map((p, i) => (
          <li key={p.tag}>
            <NextLink
              href={href(p.tag)}
              onClick={onPick}
              title={`${p.tag} · ${p.count} ${p.count === 1 ? one : many}`}
              className={styles.tag}
              style={
                {
                  "--x": `${p.x}px`,
                  "--y": `${p.y}px`,
                  "--w": `${p.w}px`,
                  "--h": `${p.h}px`,
                  "--font": `${p.font}px`,
                  // How strongly it's lit, by count, and its place in the entrance, biggest first
                  "--strength": Math.sqrt(p.count / max).toFixed(3),
                  "--order": i,
                } as React.CSSProperties
              }
            >
              <span>{p.tag}</span>
              <span className={styles.count}>{p.count}</span>
            </NextLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
