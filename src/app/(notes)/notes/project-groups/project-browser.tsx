"use client";

import Image from "next/image";
import NextLink from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRightIcon, ChevronLeftIcon, ChevronRightIcon, GithubIcon, PlayIcon, XIcon } from "lucide-react";
import { Panel, PanelClose, PanelContent, PanelDescription, PanelTitle, usePanelKind } from "@/components/site/panel";
import { StageDot, StageTag } from "@/components/site/project-stage";
import { Button } from "@/components/ui/button";
import type { Project } from "@/lib/goatboat";
import { KindGlyph, type KindIcon } from "./project-types";
import styles from "./project-browser.module.css";

export type Family = { project: Project; children: Project[] };
export type BrowserKind = { name: string; icon: KindIcon; families: Family[] };

/** One stop in the lightbox: a project, where it sits, and its family */
type Stop = { project: Project; kind: BrowserKind; parent?: Project; children: Project[] };

/** A project's picture, filling its box */
function Thumb({ project, sizes, className }: { project: Project; sizes: string; className: string }) {
  return (
    <span className={className}>
      {project.thumbnail && (
        <Image
          src={project.thumbnail.url}
          alt=""
          width={project.thumbnail.width ?? 1280}
          height={project.thumbnail.height ?? 720}
          sizes={sizes}
          className={styles.fill}
        />
      )}
    </span>
  );
}

/**
 * The projects by kind, smaller: each kind under its big name, its projects as cards three across on a wide screen,
 * a project's subprojects along its card's bottom. Any card or subproject opens the lightbox on it, which steps
 * through every project in this order.
 */
export function ProjectBrowser({ kinds }: { kinds: BrowserKind[] }) {
  // Every project in page order, each subproject right after its parent
  const stops: Stop[] = kinds.flatMap((kind) =>
    kind.families.flatMap(({ project, children }) => [
      { project, kind, children },
      ...children.map((child) => ({ project: child, kind, parent: project, children: [] })),
    ]),
  );
  const indexOf = (p: Project) => stops.findIndex((s) => s.project.id === p.id);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const show = (p: Project) => {
    setIndex(indexOf(p));
    setOpen(true);
  };

  return (
    <>
      {kinds.map((kind) => (
        <section key={kind.name} className={styles.chapter}>
          <header className={styles.chapterHead}>
            <span className={styles.chapterIcon}>
              <KindGlyph icon={kind.icon} />
            </span>
            <h3 className={styles.chapterName}>{kind.name}</h3>
          </header>
          <div className={styles.grid}>
            {kind.families.map(({ project, children }) => (
              <div key={project.id} className={styles.card}>
                <button type="button" className={styles.cardMain} onClick={() => show(project)}>
                  <Thumb project={project} sizes="(min-width: 56rem) 20rem, 100vw" className={styles.cardThumb} />
                  <span className={styles.cardTitle}>
                    {project.stage && <StageDot stage={project.stage} />}
                    {project.title}
                  </span>
                  {project.tagline && <span className={styles.cardTagline}>{project.tagline}</span>}
                </button>
                {children.length > 0 && (
                  <ul className={styles.strip}>
                    {children.map((child) => (
                      <li key={child.id}>
                        <button type="button" className={styles.stripSub} onClick={() => show(child)}>
                          <Thumb project={child} sizes="7rem" className={styles.stripThumb} />
                          <span className={styles.stripName}>{child.title}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}

      <Panel open={open} onOpenChange={setOpen}>
        <PanelContent bare surface="var(--background)">
          {stops[index] && (
            <Lightbox
              stop={stops[index]}
              place={index + 1}
              total={stops.length}
              prev={index > 0 ? stops[index - 1].project : undefined}
              next={index < stops.length - 1 ? stops[index + 1].project : undefined}
              go={(p) => setIndex(indexOf(p))}
            />
          )}
        </PanelContent>
      </Panel>
    </>
  );
}

/** A link out of the lightbox, as a small outlined button with its icon */
function LinkOut({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  const external = /^https?:/.test(href);
  return (
    <Button
      variant="outline"
      size="sm"
      className={styles.linkOut}
      // a link drawn as a button, so not a native <button>
      nativeButton={false}
      render={external ? <a href={href} target="_blank" rel="noreferrer" /> : <NextLink href={href} />}
    >
      {icon}
      {children}
    </Button>
  );
}

/** One project in full, with the way to the projects either side of it */
function Lightbox({
  stop,
  place,
  total,
  prev,
  next,
  go,
}: {
  stop: Stop;
  place: number;
  total: number;
  prev?: Project;
  next?: Project;
  go: (p: Project) => void;
}) {
  const { project, kind, parent, children } = stop;
  const modal = usePanelKind() === "modal";

  // The arrow keys step through the projects, as in a gallery. Heard on the way down (capture): the dialog stops
  // keys from bubbling out of it
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft" && prev) go(prev);
      if (event.key === "ArrowRight" && next) go(next);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [prev, next, go]);

  return (
    <div className={styles.box}>
      <div className={styles.scroll}>
        <Thumb project={project} sizes="(min-width: 56rem) 48rem, 100vw" className={styles.hero} />
        <div className={styles.body}>
          <div className={styles.kind}>
            <KindGlyph icon={kind.icon} />
            {kind.name}
            {parent && (
              <>
                <span aria-hidden="true">/</span>
                <button type="button" className={styles.parentLink} onClick={() => go(parent)}>
                  {parent.title}
                </button>
              </>
            )}
          </div>
          <PanelTitle className={styles.title}>{project.title}</PanelTitle>
          {project.tagline && <PanelDescription className={styles.tagline}>{project.tagline}</PanelDescription>}
          {project.stage && <StageTag stage={project.stage} />}
          {project.description && project.description !== project.tagline && (
            <p className={styles.description}>{project.description}</p>
          )}

          <div className={styles.links}>
            <LinkOut href={`/projects/${project.slug}`} icon={<ArrowUpRightIcon />}>
              Project page
            </LinkOut>
            {project.appHref && (
              <LinkOut href={project.appHref} icon={<ArrowUpRightIcon />}>
                Open it
              </LinkOut>
            )}
            {project.demoUrl && (
              <LinkOut href={project.demoUrl} icon={<PlayIcon />}>
                Demo
              </LinkOut>
            )}
            {project.repos?.map((repo) => (
              <LinkOut key={repo} href={repo} icon={<GithubIcon />}>
                Code
              </LinkOut>
            ))}
          </div>

          {project.tags && project.tags.length > 0 && (
            <ul className={styles.tags}>
              {project.tags.map((tag) => (
                <li key={tag} className={styles.tag}>
                  {tag}
                </li>
              ))}
            </ul>
          )}

          {children.length > 0 && (
            <div className={styles.children}>
              <span className={styles.childrenLabel}>Inside it</span>
              <ul className={styles.childList}>
                {children.map((child) => (
                  <li key={child.id}>
                    <button type="button" className={styles.child} onClick={() => go(child)}>
                      <Thumb project={child} sizes="9rem" className={styles.childThumb} />
                      <span className={styles.childName}>
                        {child.stage && <StageDot stage={child.stage} />}
                        {child.title}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* the way through: the projects either side, named, and where this one is */}
      <nav className={styles.nav} aria-label="Projects">
        <Button variant="ghost" size="sm" className={styles.step} disabled={!prev} onClick={() => prev && go(prev)}>
          <ChevronLeftIcon />
          <span className={styles.stepName}>{prev?.title ?? "Previous"}</span>
        </Button>
        <span className={styles.place}>
          {place} of {total}
        </span>
        <Button variant="ghost" size="sm" className={styles.step} disabled={!next} onClick={() => next && go(next)}>
          <span className={styles.stepName}>{next?.title ?? "Next"}</span>
          <ChevronRightIcon />
        </Button>
      </nav>

      {modal && (
        <PanelClose render={<Button variant="ghost" size="icon-sm" className={styles.close} aria-label="Close" />}>
          <XIcon />
        </PanelClose>
      )}
    </div>
  );
}
