"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Check, Copy, Maximize2, Minimize2, WrapText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import styles from "./CodeBlockClient.module.css";

export interface HighlightedFile {
  key: string;
  path?: string;
  language: string;
  /** raw text; what the copy button copies */
  content: string;
  highlighted: ReactNode;
}

interface CodeBlockClientProps {
  files: HighlightedFile[];
  className?: string;
  header: boolean;
  lineNumbers: boolean;
  fit: boolean;
  /** Which expanded view this copy is: the desktop lightbox, or the phone's full-screen drawer. Its first button closes instead of opens */
  expanded?: "lightbox" | "drawer";
  /** The file to start on, so the expanded view opens on the file being read */
  initialIndex?: number;
}

function fileName(path: string) {
  return path.split("/").pop() ?? path;
}

/** Shows a file's full path in a tooltip just under the cursor, after a pause like VS Code's so moving across the list doesn't flash one per file. */
function PathTip({ path, element }: { path?: string; element: React.ReactElement }) {
  if (!path) return element;
  return (
    <Tooltip trackCursorAxis="both">
      <TooltipTrigger delay={1000} render={element} />
      <TooltipContent arrow={false} side="bottom" align="start" sideOffset={16} className={styles.tooltip}>{path}</TooltipContent>
    </Tooltip>
  );
}

export function CodeBlockClient({ files, className, header, lineNumbers, fit, expanded, initialIndex = 0 }: CodeBlockClientProps) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [view, setView] = useState<"lightbox" | "drawer" | null>(null);
  const [wrap, setWrap] = useState(false);
  const [copied, setCopied] = useState(false);
  const [overflows, setOverflows] = useState(false);
  const [more, setMore] = useState({ left: false, right: false });
  const codeRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);

  // files can shrink under a kept index (e.g. Fast Refresh preserving state)
  const active = files[activeIndex] ?? files[0];
  const isMultiFile = files.length > 1;
  // Both expanded views keep one size across files: the lightbox's width and height, the drawer's height
  const stacked = Boolean(expanded) && isMultiFile;

  // measure only while unwrapped; wrapped code never overflows
  useEffect(() => {
    const el = codeRef.current;
    if (!el || wrap) return;
    const check = () => setOverflows(el.scrollWidth > el.clientWidth);
    check();
    document.fonts.ready.then(check);
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [wrap, activeIndex]);

  // In the lightbox one scroller serves every file, so a new file starts at its top left
  useEffect(() => {
    if (expanded) codeRef.current?.scrollTo(0, 0);
  }, [expanded, activeIndex]);

  // which ends of the file strip have files scrolled out of view, so those edges can fade
  useEffect(() => {
    const el = tabsRef.current;
    if (!el) return;
    const check = () =>
      setMore({
        left: el.scrollLeft > 1,
        right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
      });
    check();
    el.addEventListener("scroll", check, { passive: true });
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", check);
      observer.disconnect();
    };
  }, [isMultiFile]);

  // Expanding opens the lightbox from the wide breakpoint (56rem, set in globals.css) up and the drawer below it. If the window crosses that line with one open, it becomes the other
  useEffect(() => {
    if (expanded) return;
    const wide = window.matchMedia("(min-width: 56rem)");
    const follow = () => setView((current) => (current ? (wide.matches ? "lightbox" : "drawer") : null));
    wide.addEventListener("change", follow);
    return () => wide.removeEventListener("change", follow);
  }, [expanded]);

  async function copy() {
    await navigator.clipboard.writeText(active.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  // A block on the page can go without a header, but if you've chosen to expand it there's room for one, so the lightbox and drawer always have it
  const showHeader = header || Boolean(expanded);
  const actions = (
    <div className={showHeader ? styles.actions : styles.floatingActions}>
      {expanded === "lightbox" && (
        <Dialog.Close
          render={<Button variant="ghost" size="icon-sm" className={styles.action} aria-label="Close expanded view" />}
        >
          <Minimize2 />
        </Dialog.Close>
      )}
      {expanded === "drawer" && (
        <DrawerClose
          render={<Button variant="ghost" size="icon-sm" className={styles.action} aria-label="Close expanded view" />}
        >
          <Minimize2 />
        </DrawerClose>
      )}
      {!expanded && (
        <Button
          variant="ghost"
          size="icon-sm"
          className={styles.action}
          aria-label="Expand code"
          onClick={() => setView(window.matchMedia("(min-width: 56rem)").matches ? "lightbox" : "drawer")}
        >
          <Maximize2 />
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon-sm"
        className={styles.action}
        aria-label={copied ? "Copied" : "Copy code"}
        onClick={copy}
      >
        {copied ? <Check /> : <Copy />}
      </Button>
      {(overflows || wrap) && (
        <Button
          variant="ghost"
          size="icon-sm"
          className={styles.action}
          aria-label="Toggle line wrap"
          aria-pressed={wrap}
          onClick={() => setWrap((value) => !value)}
        >
          <WrapText />
        </Button>
      )}
    </div>
  );

  return (
    // Its own provider with no grace period: by default, once one tooltip has shown, the next opens instantly
    <TooltipProvider timeout={0}>
    <figure
      className={cn(styles.block, className)}
      data-wrap={wrap}
      data-header={showHeader}
      data-line-numbers={lineNumbers}
      data-fit={fit}
      data-expanded={expanded}
    >
      {showHeader ? (
        <div className={styles.header}>
          {stacked ? (
            // Each file's language and path are one unit, and the units share one grid cell, so the header is as wide as the longest unit, doesn't change width when you switch files, and the gap between language and path is always the same
            <PathTip
              path={active.path}
              element={
                <span className={cn(styles.valueStack, styles.pathStack)}>
                  {files.map((file, index) => (
                    <span key={file.key} className={cn(styles.headerUnit, styles.stacked)} data-active={index === activeIndex}>
                      <span className={styles.language}>{file.language}</span>
                      {file.path && <span className={styles.path}>{file.path}</span>}
                    </span>
                  ))}
                </span>
              }
            />
          ) : (
            <>
              <span className={styles.language}>{active.language}</span>
              {active.path && <PathTip path={active.path} element={<span className={styles.path}>{active.path}</span>} />}
            </>
          )}
          {actions}
        </div>
      ) : (
        actions
      )}

      {isMultiFile && (
        <div
          ref={tabsRef}
          className={styles.tabs}
          role="tablist"
          aria-label="Files"
          data-more-left={more.left}
          data-more-right={more.right}
        >
          {files.map((file, index) => (
            <PathTip
              key={file.key}
              path={file.path}
              element={
                <button
                  type="button"
                  role="tab"
                  aria-selected={index === activeIndex}
                  className={styles.tab}
                  onClick={() => setActiveIndex(index)}
                >
                  {file.path ? fileName(file.path) : `File ${index + 1}`}
                </button>
              }
            />
          ))}
        </div>
      )}

      <div className={styles.body}>
        {isMultiFile && (
          <nav className={styles.explorer} aria-label="Explorer">
            {/* Empty rows the size of the list, capped, give the explorer the height of its list up to about half a screen and no more; the real list fills whatever height the block ends up with and scrolls only if it's taller than that */}
            <div className={styles.explorerSizer} aria-hidden="true">
              {files.map((file) => (
                <span key={file.key} className={styles.explorerItem}>
                  {"\u00a0"}
                </span>
              ))}
            </div>
            <div className={styles.explorerList}>
              {files.map((file, index) => (
                <PathTip
                  key={file.key}
                  path={file.path}
                  element={
                    <button
                      type="button"
                      aria-current={index === activeIndex ? "true" : undefined}
                      className={styles.explorerItem}
                      onClick={() => setActiveIndex(index)}
                    >
                      {file.path ?? `File ${index + 1}`}
                    </button>
                  }
                />
              ))}
            </div>
          </nav>
        )}

        <div
          ref={stacked ? undefined : codeRef}
          className={cn(styles.code, stacked && styles.codeStacked)}
          role={isMultiFile ? "tabpanel" : undefined}
        >
          {stacked ? (
            // Unseen copies of every file share one grid cell and give the box the size of the biggest; the active file sits over them and does the scrolling, so a small file doesn't scroll because a big one is hidden behind it
            <>
              <div className={styles.stack} aria-hidden="true">
                {files.map((file) => (
                  <div key={file.key} className={styles.stacked}>
                    {file.highlighted}
                  </div>
                ))}
              </div>
              <div ref={codeRef} className={styles.scroller}>
                {active.highlighted}
              </div>
            </>
          ) : (
            active.highlighted
          )}
        </div>
      </div>
    </figure>
    {!expanded && (
      <>
        <Dialog.Root open={view === "lightbox"} onOpenChange={(open) => !open && setView(null)}>
          <Dialog.Portal>
            <Dialog.Backdrop className={styles.backdrop} />
            <Dialog.Popup className={styles.lightbox}>
              <Dialog.Title className={styles.srOnly}>{active.path ?? `${active.language} code`}</Dialog.Title>
              <CodeBlockClient
                files={files}
                header={header}
                lineNumbers={lineNumbers}
                fit={false}
                expanded="lightbox"
                initialIndex={activeIndex}
              />
            </Dialog.Popup>
          </Dialog.Portal>
        </Dialog.Root>
        <Drawer open={view === "drawer"} onOpenChange={(open) => !open && setView(null)} showSwipeHandle>
          <DrawerContent className={styles.drawer}>
            <DrawerTitle className={styles.srOnly}>{active.path ?? `${active.language} code`}</DrawerTitle>
            <CodeBlockClient
              files={files}
              header={header}
              lineNumbers={lineNumbers}
              fit={false}
              expanded="drawer"
              initialIndex={activeIndex}
            />
          </DrawerContent>
        </Drawer>
      </>
    )}
    </TooltipProvider>
  );
}
