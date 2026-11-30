"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy, EllipsisIcon, Maximize2, Minimize2 } from "lucide-react";
import { Panel, PanelClose, PanelContent, PanelTitle, usePanelKind } from "@/components/site/panel";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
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
  /** This copy is the expanded view, inside a Panel: a lightbox on desktop and tablets, a drawer on phones. Its first button closes instead of expands */
  expanded?: boolean;
  /** The file to start on, so the expanded view opens on the file being read */
  initialIndex?: number;
  /** The block's width on the page, in pixels, when it was expanded: the lightbox is never narrower, so expanding never shrinks it */
  pageWidth?: number;
}

// The wrap button shows what pressing it does, drawn like lucide's icons so they sit with the others
const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

/** "Wrap": lines that get shorter, like text broken to fit */
function WrapIcon() {
  return (
    <svg {...iconProps}>
      <path d="M3 6h18M3 12h13M3 18h8" />
    </svg>
  );
}

/** "Unwrap": three equal lines, each running on unbroken */
function NoWrapIcon() {
  return (
    <svg {...iconProps}>
      <path d="M3 6h18M3 12h18M3 18h18" />
    </svg>
  );
}

function fileName(path: string) {
  return path.split("/").pop() ?? path;
}

/** Shows a file's full path in a tooltip just under the cursor, after a pause like VS Code's so moving across the list doesn't flash one per file. */
function PathTip({ path, element }: { path?: string; element: React.ReactElement }) {
  if (!path) return element;
  return (
    <Tooltip trackCursorAxis="both">
      <TooltipTrigger render={element} />
      <TooltipContent side="bottom" align="start" sideOffset={16}>{path}</TooltipContent>
    </Tooltip>
  );
}

export function CodeBlockClient({
  files,
  className,
  header,
  lineNumbers,
  fit,
  expanded = false,
  initialIndex = 0,
  pageWidth,
}: CodeBlockClientProps) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [expandOpen, setExpandOpen] = useState(false);
  const [expandWidth, setExpandWidth] = useState(0);
  const figureRef = useRef<HTMLElement>(null);
  const [wrap, setWrap] = useState(false);
  const [copied, setCopied] = useState(false);
  const [overflows, setOverflows] = useState(false);
  const [more, setMore] = useState({ left: false, right: false });
  const codeRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  // Inside the expanded view, which kind of panel holds it: they're styled differently
  const panelKind = usePanelKind();

  // files can shrink under a kept index (e.g. Fast Refresh preserving state)
  const active = files[activeIndex] ?? files[0];
  const isMultiFile = files.length > 1;
  // Both expanded views keep one size across files: the lightbox's width and height, the drawer's height
  const stacked = expanded && isMultiFile;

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

  // In the expanded view one scroller serves every file, so a new file starts at its top left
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

  // Notes the block's width on the page as it opens, for the lightbox's least width
  function openExpanded() {
    setExpandWidth(figureRef.current?.offsetWidth ?? 0);
    setExpandOpen(true);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(active.content);
    } catch {
      // The browser refused the clipboard (no permission, or not a secure page); there's nothing else to do, so no check either
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  // A block on the page can go without a header, but if you've chosen to expand it there's room for one, so the expanded view always has it
  const showHeader = header || expanded;
  // Wrap is only offered once a line overflows, and stays while wrapping so it can be turned off
  const showWrap = overflows || wrap;
  const toggleWrap = () => setWrap((value) => !value);

  const buttons = (
    <>
      {expanded ? (
        <PanelClose
          render={<Button variant="ghost" size="icon-sm" className={styles.action} aria-label="Close expanded view" />}
        >
          <Minimize2 />
        </PanelClose>
      ) : (
        <Button
          variant="ghost"
          size="icon-sm"
          className={styles.action}
          aria-label="Expand code"
          onClick={openExpanded}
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
      {showWrap && (
        // Labelled and drawn as what it will do, not as a pressed or unpressed toggle
        <Button
          variant="ghost"
          size="icon-sm"
          className={cn(styles.action, styles.wrapToggle)}
          aria-label={wrap ? "Unwrap lines" : "Wrap lines"}
          onClick={toggleWrap}
        >
          {wrap ? <NoWrapIcon /> : <WrapIcon />}
        </Button>
      )}
    </>
  );

  const actions = (
    <div className={showHeader ? styles.actions : styles.floatingActions}>
      {expanded ? (
        buttons
      ) : (
        // On the page, a touch screen (phone or tablet) gets a menu instead of the row: it can't hover to reveal the buttons, and one button covers less of the code. Both are rendered and CSS picks one (the touch variant), so neither flashes in on load
        <>
          <span className={styles.inlineButtons}>{buttons}</span>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="icon-sm" className={cn(styles.action, styles.menuButton)} aria-label="Code options" />
              }
            >
              <EllipsisIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className={styles.menu}>
              <DropdownMenuItem onClick={openExpanded}>
                <Maximize2 />
                Expand
              </DropdownMenuItem>
              {/* stays open so "Copied" can be seen */}
              <DropdownMenuItem closeOnClick={false} onClick={copy}>
                {copied ? <Check /> : <Copy />}
                {copied ? "Copied" : "Copy"}
              </DropdownMenuItem>
              {showWrap && (
                <DropdownMenuItem onClick={toggleWrap}>
                  {wrap ? <NoWrapIcon /> : <WrapIcon />}
                  {wrap ? "Unwrap lines" : "Wrap lines"}
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      )}
    </div>
  );

  return (
    // Its own provider with no grace period: by default, once one tooltip has shown, the next opens instantly
    <TooltipProvider timeout={0}>
    <figure
      ref={figureRef}
      className={cn(styles.block, className)}
      data-wrap={wrap}
      data-header={showHeader}
      data-line-numbers={lineNumbers}
      data-fit={fit}
      data-expanded={expanded ? (panelKind === "drawer" ? "drawer" : "lightbox") : undefined}
      style={pageWidth ? ({ "--page-width": `${pageWidth}px` } as React.CSSProperties) : undefined}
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
                  {" "}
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
      // Opens on the file being read; a drawer on phones and a lightbox everywhere else, chosen by the Panel
      <Panel open={expandOpen} onOpenChange={setExpandOpen}>
        {/* the editor background (.block in the module), so the drawer's swipe handle strip matches the code under it */}
        <PanelContent bare surface="#1e1e1e">
          <PanelTitle className={styles.srOnly}>{active.path ?? `${active.language} code`}</PanelTitle>
          <CodeBlockClient
            files={files}
            header={header}
            lineNumbers={lineNumbers}
            // the lightbox sizes to the code instead, at least as wide as the block was on the page (pageWidth)
            fit={false}
            expanded
            initialIndex={activeIndex}
            pageWidth={expandWidth}
          />
        </PanelContent>
      </Panel>
    )}
    </TooltipProvider>
  );
}
