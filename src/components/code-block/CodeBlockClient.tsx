"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  Check,
  Copy,
  EllipsisIcon,
  Maximize2,
  Minimize2,
  MinusIcon,
  PanelLeftClose,
  PanelLeftOpen,
  PlusIcon,
} from "lucide-react";
import { Panel, PanelClose, PanelContent, PanelTitle, usePanelKind } from "@/components/site/panel";
import { Window } from "@/components/site/window";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { matches } from "@/lib/device";
import { cn } from "@/lib/utils";
import type { FileIcon } from "./file-icon";
import styles from "./CodeBlockClient.module.css";

export interface HighlightedFile {
  key: string;
  path?: string;
  /** the language's id as written (ts, sh), for the highlighter and placeholder file names */
  language: string;
  /** the language's full name, for people (TypeScript, Shell), worked out on the server (highlight.ts) */
  languageName: string;
  /** raw text; what the copy button copies */
  content: string;
  /** its file icon, worked out on the server (file-icon.ts) */
  icon: FileIcon;
  highlighted: ReactNode;
}

/** A file's icon, as VS Code draws it: its Seti glyph in its colour, the size of the text beside it */
function FileGlyph({ icon }: { icon: FileIcon }) {
  return (
    <span className={styles.fileIcon} style={{ "--icon-color": icon.color } as React.CSSProperties} aria-hidden="true">
      {icon.glyph}
    </span>
  );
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
  /** This copy is the window view (desktops and trackpad tablets): it draws its own Window, open while `open` is */
  windowed?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Where on the screen the window grows from: the button that opened it */
  origin?: { x: number; y: number };
}

/** File extensions for the languages that commonly come without a file name, for the window's placeholder name */
const EXTENSIONS: Record<string, string> = {
  typescript: "ts",
  javascript: "js",
  python: "py",
  bash: "sh",
  shell: "sh",
  shellscript: "sh",
  sh: "sh",
  markdown: "md",
  yaml: "yml",
  text: "txt",
  plaintext: "txt",
};

// The window's code size, in pixels: where it starts, and how small and large the toolbar's buttons take it
const FONT_SIZE = { start: 14, min: 10, max: 24 };

// Whether the window's explorer shows is kept apart for single-file and multi-file blocks, since each starts its own
// way: a single file's window without it, as the block is on the page; several files' with it, to choose between them
type FileCount = "single" | "multi";
type KeptSettings = { fontSize?: number; sidebar?: Partial<Record<FileCount, boolean>> };
type WindowSettings = { fontSize: number; sidebar: boolean };
const SETTINGS_KEY = "code-window-settings";

/** How a new code window starts, and what "Reset to default" puts back: the explorer only for several files */
const defaultSettings = (files: FileCount): WindowSettings => ({ fontSize: FONT_SIZE.start, sidebar: files === "multi" });

function readKept(): KeptSettings {
  try {
    const kept = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? "null");
    return kept && typeof kept === "object" ? kept : {};
  } catch {
    return {};
  }
}

/** The code window's settings as last left for this kind of block, or its defaults where there are none */
function loadSettings(files: FileCount): WindowSettings {
  const defaults = defaultSettings(files);
  const kept = readKept();
  const fontSize = Number(kept.fontSize);
  const sidebar = kept.sidebar?.[files];
  return {
    fontSize: fontSize >= FONT_SIZE.min && fontSize <= FONT_SIZE.max ? fontSize : defaults.fontSize,
    sidebar: typeof sidebar === "boolean" ? sidebar : defaults.sidebar,
  };
}

/** Keeps the settings for this kind of block, leaving the other kind's explorer choice as it was */
function saveSettings(files: FileCount, settings: WindowSettings) {
  const kept = readKept();
  try {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({ fontSize: settings.fontSize, sidebar: { ...kept.sidebar, [files]: settings.sidebar } }),
    );
  } catch {
    // storage full or turned off: the settings just won't be remembered
  }
}

/**
 * The window's code size, as a word processor has it: smaller and larger buttons either side of the size in a box,
 * which can be typed into. Enter or leaving the box takes what's typed, kept within the least and greatest sizes;
 * Esc, or anything that isn't a number, puts back the size it had
 */
function FontSizeControl({ size, onChange }: { size: number; onChange: (size: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const clamp = (value: number) => Math.min(FONT_SIZE.max, Math.max(FONT_SIZE.min, value));
  const commit = () => {
    const typed = Math.round(Number(draft));
    if (draft?.trim() && Number.isFinite(typed)) onChange(clamp(typed));
    setDraft(null);
  };

  return (
    <div className={styles.fontSize} role="group" aria-label="Text size">
      <Button
        variant="ghost"
        size="icon-sm"
        className={styles.toolButton}
        aria-label="Smaller text"
        disabled={size <= FONT_SIZE.min}
        onClick={() => onChange(clamp(size - 1))}
      >
        <MinusIcon />
      </Button>
      <input
        className={styles.fontSizeInput}
        inputMode="numeric"
        aria-label="Text size in pixels"
        value={draft ?? String(size)}
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => setDraft(event.currentTarget.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
          if (event.key === "Escape") {
            // only the edit is let go: the window stays open
            event.stopPropagation();
            setDraft(null);
            const input = event.currentTarget;
            requestAnimationFrame(() => input.blur());
          }
          if (event.key === "ArrowUp" || event.key === "ArrowDown") {
            event.preventDefault();
            onChange(clamp(size + (event.key === "ArrowUp" ? 1 : -1)));
            setDraft(null);
          }
        }}
      />
      <Button
        variant="ghost"
        size="icon-sm"
        className={styles.toolButton}
        aria-label="Larger text"
        disabled={size >= FONT_SIZE.max}
        onClick={() => onChange(clamp(size + 1))}
      >
        <PlusIcon />
      </Button>
    </div>
  );
}

/** A name for a file that has none, from its language, so the window's explorer always has something to list: snippet.tsx */
const placeholderName = (language: string) => `snippet.${EXTENSIONS[language] ?? language}`;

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
  windowed = false,
  open = false,
  onOpenChange,
  origin: windowOrigin,
}: CodeBlockClientProps) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [expandOpen, setExpandOpen] = useState(false);
  const [expandWidth, setExpandWidth] = useState(0);
  const [windowOpen, setWindowOpen] = useState(false);
  // A new window view each time it opens, so it starts on the file being read with the block's own settings
  const [windowKey, setWindowKey] = useState(0);
  // Line numbers can be turned off in the window's menu; on the page they're the block's own setting
  const [numbers, setNumbers] = useState(lineNumbers);
  // The window's own settings: its code size, and whether the explorer shows. Kept for every code window, the explorer
  // apart for single-file and multi-file blocks (the window view only ever renders in the browser, after a press, so it
  // can read them as it starts)
  const fileCount: FileCount = files.length > 1 ? "multi" : "single";
  const defaults = defaultSettings(fileCount);
  const [fontSize, setFontSize] = useState(() => (windowed ? loadSettings(fileCount).fontSize : defaults.fontSize));
  const [sidebar, setSidebar] = useState(() => (windowed ? loadSettings(fileCount).sidebar : defaults.sidebar));
  // Where the window grows from: the middle of the button that opened it
  const [origin, setOrigin] = useState<{ x: number; y: number }>();

  useEffect(() => {
    if (windowed) saveSettings(fileCount, { fontSize, sidebar });
  }, [windowed, fileCount, fontSize, sidebar]);
  const figureRef = useRef<HTMLElement>(null);
  const [wrap, setWrap] = useState(false);
  // The window's "Reset to default" puts every setting back as this block's window first starts, as well as its size
  // and place
  const settingsChanged =
    fontSize !== defaults.fontSize || sidebar !== defaults.sidebar || wrap || numbers !== lineNumbers;
  const resetSettings = () => {
    setFontSize(defaults.fontSize);
    setSidebar(defaults.sidebar);
    setWrap(false);
    setNumbers(lineNumbers);
  };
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
  // On the page, every file is rendered, each in its own panel, the inactive ones hidden: so search engines, view-source
  // and find-in-page see all of them, not just the first (a request's response, say). The expanded and window views
  // render only the file being read
  const filePanels = isMultiFile && !expanded && !windowed;
  const idBase = useId();
  const tabId = (index: number) => `${idBase}-tab-${index}`;
  const panelId = (index: number) => `${idBase}-panel-${index}`;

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

  // Find-in-page can search the hidden files: once running, their panels are hidden "until found", and a match in one
  // switches the block to that file. React only writes hidden as on or off, so this sets it on the elements itself, again
  // whenever the active file changes (React puts a plain hidden back on the file just left). Where a browser doesn't
  // support it, the panels stay plainly hidden, still in the page for search engines
  useEffect(() => {
    const el = codeRef.current;
    if (!el || !filePanels || !("onbeforematch" in document.body)) return;
    const panels = Array.from(el.querySelectorAll<HTMLElement>("[data-file-panel]"));
    for (const panel of panels) if (panel.hidden) panel.setAttribute("hidden", "until-found");
    const found = (event: Event) => setActiveIndex(panels.indexOf(event.currentTarget as HTMLElement));
    for (const panel of panels) panel.addEventListener("beforematch", found);
    return () => {
      for (const panel of panels) panel.removeEventListener("beforematch", found);
    };
  }, [filePanels, activeIndex]);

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

  // A phone gets the drawer; everything else, the window, which grows from the middle of whatever was pressed. The
  // drawer notes the block's width on the page as it opens
  function openExpanded(event: React.MouseEvent<HTMLElement>) {
    if (matches("handheld")) {
      setExpandWidth(figureRef.current?.offsetWidth ?? 0);
      setExpandOpen(true);
      return;
    }
    const pressed = event.currentTarget.getBoundingClientRect();
    setOrigin({ x: pressed.left + pressed.width / 2, y: pressed.top + pressed.height / 2 });
    setWindowKey((key) => key + 1);
    setWindowOpen(true);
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

  // A block on the page can go without a header, but if you've chosen to expand it there's room for one, so the expanded view always has it. The window's title bar and toolbar take its place there
  const showHeader = !windowed && (header || expanded);
  // Wrap is only offered once a line overflows, and stays while wrapping so it can be turned off; the window has room to always offer it
  const showWrap = windowed || overflows || wrap;
  // The window's explorer follows its sidebar button, so even one file can have it; on the page only several files do
  const showExplorer = windowed ? sidebar : isMultiFile;
  const nameOf = (file: HighlightedFile) => file.path ?? (windowed ? placeholderName(file.language) : undefined);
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
          className={styles.action}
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

  const figure = (
    <figure
      ref={figureRef}
      className={cn(styles.block, className)}
      data-wrap={wrap}
      data-header={showHeader}
      data-line-numbers={numbers}
      data-fit={fit}
      // on a phone, a block in the page (not one opened large) runs edge to edge unless it's fitted to its code
      // (content.css)
      data-bleed={!fit && !expanded && !windowed ? "" : undefined}
      data-expanded={windowed ? "window" : expanded ? (panelKind === "drawer" ? "drawer" : "lightbox") : undefined}
      style={
        windowed
          ? ({ "--code-size": `${fontSize}px` } as React.CSSProperties)
          : pageWidth
            ? ({ "--page-width": `${pageWidth}px` } as React.CSSProperties)
            : undefined
      }
    >
      {showHeader ? (
        <div className={styles.header}>
          {stacked ? (
            // Each file's label (its icon and path, or its icon and language when it has no path) is one unit, and the units share one grid cell, so the header is as wide as the longest unit and doesn't change width when you switch files
            <PathTip
              path={active.path}
              element={
                <span className={cn(styles.valueStack, styles.pathStack)}>
                  {files.map((file, index) => (
                    <span key={file.key} className={cn(styles.headerUnit, styles.stacked)} data-active={index === activeIndex}>
                      {file.path ? (
                        <span className={styles.path}>
                          <FileGlyph icon={file.icon} />
                          {file.path}
                        </span>
                      ) : (
                        <span className={styles.language}>
                          <FileGlyph icon={file.icon} />
                          {file.languageName}
                        </span>
                      )}
                    </span>
                  ))}
                </span>
              }
            />
          ) : (
            // A file with a path is named by its icon and path, which already ends in its extension, so the language
            // isn't repeated; one without a path is named by its icon and language
            active.path ? (
              <PathTip
                path={active.path}
                element={
                  <span className={styles.path}>
                    <FileGlyph icon={active.icon} />
                    {active.path}
                  </span>
                }
              />
            ) : (
              <span className={styles.language}>
                <FileGlyph icon={active.icon} />
                {active.languageName}
              </span>
            )
          )}
          {actions}
        </div>
      ) : (
        !windowed && actions
      )}

      {isMultiFile && !windowed && (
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
                  id={tabId(index)}
                  aria-controls={filePanels ? panelId(index) : undefined}
                  aria-selected={index === activeIndex}
                  className={styles.tab}
                  onClick={() => setActiveIndex(index)}
                >
                  <FileGlyph icon={file.icon} />
                  {/* a file with no path is named by its language, as a single block's header names it */}
                  {file.path ? fileName(file.path) : file.languageName}
                </button>
              }
            />
          ))}
        </div>
      )}

      <div className={styles.body}>
        {showExplorer && (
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
                      <FileGlyph icon={file.icon} />
                      {nameOf(file) ?? `File ${index + 1}`}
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
          role={isMultiFile && !filePanels ? "tabpanel" : undefined}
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
          ) : filePanels ? (
            files.map((file, index) => (
              <div
                key={file.key}
                id={panelId(index)}
                role="tabpanel"
                aria-labelledby={tabId(index)}
                hidden={index !== activeIndex}
                data-file-panel
              >
                {file.highlighted}
              </div>
            ))
          ) : (
            active.highlighted
          )}
        </div>
      </div>
    </figure>
  );

  if (windowed) {
    return (
      <TooltipProvider timeout={0}>
        <Window
          open={open}
          onOpenChange={(next) => onOpenChange?.(next)}
          title={nameOf(active) ?? active.languageName}
          icon={<FileGlyph icon={active.icon} />}
          // every code window opens where the last one was left
          storageKey="code"
          origin={windowOrigin}
          className={styles.window}
          changed={settingsChanged}
          onReset={resetSettings}
          toolbar={
            // the explorer's toggle on its own at the start, as in an editor; the rest at the far end, by the menu: the
            // code's size, then the content's own buttons, named as well as drawn since a toolbar has the room
            <>
              <Button
                variant="ghost"
                size="icon-sm"
                className={styles.toolButton}
                aria-label={sidebar ? "Hide files" : "Show files"}
                aria-pressed={sidebar}
                onClick={() => setSidebar((value) => !value)}
              >
                {sidebar ? <PanelLeftClose /> : <PanelLeftOpen />}
              </Button>
              <span className={styles.toolSpacer} />
              <FontSizeControl size={fontSize} onChange={setFontSize} />
              <span className={styles.toolDivider} aria-hidden="true" />
              <Button variant="ghost" size="sm" className={styles.toolButton} onClick={copy}>
                {copied ? <Check /> : <Copy />}
                {copied ? "Copied" : "Copy"}
              </Button>
              <Button variant="ghost" size="sm" className={styles.toolButton} onClick={toggleWrap}>
                {wrap ? <NoWrapIcon /> : <WrapIcon />}
                {wrap ? "Unwrap" : "Wrap"}
              </Button>
            </>
          }
          menu={
            <DropdownMenuCheckboxItem checked={numbers} onCheckedChange={setNumbers}>
              Line numbers
            </DropdownMenuCheckboxItem>
          }
        >
          {figure}
        </Window>
      </TooltipProvider>
    );
  }

  return (
    // Its own provider with no grace period: by default, once one tooltip has shown, the next opens instantly
    <TooltipProvider timeout={0}>
    {figure}
    {!expanded && windowKey > 0 && (
      // Opens on the file being read, in a window on desktops and tablets; there from the first time it's opened
      <CodeBlockClient
        key={windowKey}
        files={files}
        header={header}
        lineNumbers={lineNumbers}
        fit={false}
        windowed
        open={windowOpen}
        onOpenChange={setWindowOpen}
        origin={origin}
        initialIndex={activeIndex}
      />
    )}
    {!expanded && (
      // Opens on the file being read; on a phone, in a drawer
      <Panel open={expandOpen} onOpenChange={setExpandOpen}>
        {/* the editor background (.block in the module), so the drawer's swipe handle strip matches the code under it */}
        <PanelContent bare surface="#1e1e1e">
          <PanelTitle className={styles.srOnly}>{active.path ?? `${active.languageName} code`}</PanelTitle>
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
