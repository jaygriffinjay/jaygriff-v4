"use client";

import Image from "next/image";
import NextLink from "next/link";
import { useState } from "react";
import {
  AppWindowIcon,
  ChartLineIcon,
  DatabaseIcon,
  GemIcon,
  GlobeIcon,
  LayoutTemplateIcon,
  MonitorIcon,
  PuzzleIcon,
  ShapesIcon,
} from "lucide-react";
import { StageDot } from "@/components/site/project-stage";
import type { Project } from "@/lib/goatboat";
import styles from "./project-types.module.css";

/** Each kind's icon, by the name the page gives it */
const ICONS = {
  cms: DatabaseIcon,
  websites: GlobeIcon,
  "web-apps": AppWindowIcon,
  data: ChartLineIcon,
  extensions: PuzzleIcon,
  desktop: MonitorIcon,
  templates: LayoutTemplateIcon,
  gems: GemIcon,
  other: ShapesIcon,
};
export type KindIcon = keyof typeof ICONS;

export type Kind = { name: string; blurb: string; icon: KindIcon; projects: (Project & { subs: number })[] };

/** A kind's icon */
export function KindGlyph({ icon }: { icon: KindIcon }) {
  const Icon = ICONS[icon];
  return <Icon aria-hidden="true" />;
}

/** A project as a big card: a large picture, its name with its stage, its tagline, and how many subprojects it has */
export function BigCard({ project }: { project: Kind["projects"][number] }) {
  return (
    <NextLink href={`/projects/${project.slug}`} className={styles.bigCard}>
      <span className={styles.bigThumb}>
        {project.thumbnail && (
          <Image
            src={project.thumbnail.url}
            alt=""
            width={project.thumbnail.width ?? 1280}
            height={project.thumbnail.height ?? 720}
            sizes="(min-width: 56rem) 30rem, 100vw"
            className={styles.bigImage}
          />
        )}
      </span>
      <span className={styles.bigTitle}>
        {project.stage && <StageDot stage={project.stage} />}
        {project.title}
      </span>
      {project.tagline && <span className={styles.bigTagline}>{project.tagline}</span>}
      {project.subs > 0 && <span className={styles.bigSubs}>+ {project.subs} more inside</span>}
    </NextLink>
  );
}

/** The chosen kind's projects as big cards, under its name */
function Shown({ kind }: { kind: Kind }) {
  return (
    <div className={styles.shown}>
      <div className={styles.shownHead}>
        <span className={styles.shownIcon}>
          <KindGlyph icon={kind.icon} />
        </span>
        <span className={styles.shownName}>{kind.name}</span>
        <span className={styles.shownBlurb}>{kind.blurb}</span>
      </div>
      <div className={styles.bigGrid}>
        {kind.projects.map((p) => (
          <BigCard key={p.id} project={p} />
        ))}
      </div>
    </div>
  );
}

/**
 * The kinds to pick from, then the picked kind's projects as big cards. As chips: a row of the kinds with their icons
 * and counts, like a tag cloud. As tiles: a tile for each kind, a collage of its projects' pictures under its name.
 */
export function KindPicker({ kinds, look }: { kinds: Kind[]; look: "chips" | "tiles" }) {
  const [picked, setPicked] = useState(0);
  const kind = kinds[picked];

  return (
    <div className={styles.picker}>
      <div className={look === "chips" ? styles.chips : styles.tiles} role="tablist" aria-label="Kinds of project">
        {kinds.map((k, i) =>
          look === "chips" ? (
            <button
              key={k.name}
              type="button"
              role="tab"
              aria-selected={i === picked}
              className={styles.chip}
              onClick={() => setPicked(i)}
            >
              <KindGlyph icon={k.icon} />
              {k.name}
              <span className={styles.chipCount}>{k.projects.length}</span>
            </button>
          ) : (
            <button
              key={k.name}
              type="button"
              role="tab"
              aria-selected={i === picked}
              className={styles.tile}
              onClick={() => setPicked(i)}
            >
              <span className={styles.collage} data-count={Math.min(k.projects.length, 4)}>
                {k.projects.slice(0, 4).map((p) =>
                  p.thumbnail ? (
                    <Image
                      key={p.id}
                      src={p.thumbnail.url}
                      alt=""
                      width={p.thumbnail.width ?? 1280}
                      height={p.thumbnail.height ?? 720}
                      sizes="10rem"
                      className={styles.collageImage}
                    />
                  ) : (
                    <span key={p.id} className={styles.collageBlank} />
                  ),
                )}
              </span>
              <span className={styles.tileLabel}>
                <span className={styles.tileIcon}>
                  <KindGlyph icon={k.icon} />
                </span>
                <span className={styles.tileName}>{k.name}</span>
                <span className={styles.tileCount}>{k.projects.length}</span>
              </span>
            </button>
          ),
        )}
      </div>
      {kind && <Shown kind={kind} />}
    </div>
  );
}
