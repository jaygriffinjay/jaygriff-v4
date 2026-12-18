"use client";

import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { EllipsisIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { EDGES, useWindowFrame } from "./use-window-frame";
import styles from "./window.module.css";

/**
 * An application window over the page, for desktops and tablets with a trackpad (never a phone: callers keep using
 * Panel there, which gives a drawer). Like a lightbox with more room: it's sized from the screen, not its content, a
 * little above centre, with a title bar, an optional toolbar and menu, and a body that fills it and scrolls itself.
 *
 * Like the lightbox, a click outside it, its close button or Esc closes it, under the same dimming; unlike it, the
 * page behind still scrolls while it's open. Drag its title bar to move it,
 * any edge or corner to resize it, and double-click the title bar to maximize or restore it (use-window-frame.ts).
 *
 *   <Window open={open} onOpenChange={setOpen} title="src/app/page.tsx" toolbar={<Buttons />} menu={<Items />}>
 *     …
 *   </Window>
 */
export function Window({
  open,
  onOpenChange,
  title,
  icon,
  toolbar,
  menu,
  storageKey,
  origin,
  changed = false,
  onReset,
  className,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** What's in the window, in the title bar: a file's path, say. Also the window's name for screen readers */
  title: string;
  /** Shown before the title: a file's icon, say */
  icon?: React.ReactNode;
  /** The content's own buttons, always showing, under the title bar */
  toolbar?: React.ReactNode;
  /** The content's less common options, as menu items, behind the "…" at the end of the toolbar */
  menu?: React.ReactNode;
  /** Remembers the size and place it's left at, for every window with this key (every code window shares "code") */  storageKey?: string;
  /** Where on the screen it grows from as it opens and shrinks back to as it closes: the middle of the button that
   * opened it. Without one, it grows from its own middle */
  origin?: { x: number; y: number };
  /** Whether the content's own settings (a code size, say) are off their defaults, so "Reset to default" is offered */
  changed?: boolean;
  /** Puts the content's own settings back to their defaults, as "Reset to default" puts the window back in its place */
  onReset?: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  const { elementRef, placed, style, onMoveStart, onResizeStart, onTitleDoubleClick, reset } =
    useWindowFrame(storageKey);

  // A window created already open (as a code block's is, fresh each time) starts closed for its first frame: the open
  // animation only plays when a dialog goes from closed to open
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  // The point it grows from and shrinks to, measured from its own top left wherever it is now, so it closes back into
  // the button even after being moved. Its layout position, not its box: the box is scaled while it animates
  const setOrigin = useCallback(
    (element: HTMLDivElement | null) => {
      if (!element || !origin) return;
      element.style.setProperty("--window-origin", `${origin.x - element.offsetLeft}px ${origin.y - element.offsetTop}px`);
    },
    [origin],
  );
  const popupRef = useCallback(
    (element: HTMLDivElement | null) => {
      elementRef.current = element;
      setOrigin(element);
    },
    [elementRef, setOrigin],
  );
  useLayoutEffect(() => setOrigin(elementRef.current), [style, setOrigin, elementRef]);

  // Once it's been moved or resized, or its content's settings changed, the menu can put all of it back as it first was
  const resettable = placed || changed;
  const resetAll = () => {
    reset();
    onReset?.();
  };
  const items = (
    <>
      {menu}
      {menu && resettable && <DropdownMenuSeparator />}
      {resettable && <DropdownMenuItem onClick={resetAll}>Reset to default</DropdownMenuItem>}
    </>
  );
  const hasMenu = Boolean(menu) || resettable;

  return (
    <Dialog.Root open={open && mounted} onOpenChange={onOpenChange} modal={false}>
      <Dialog.Portal>
        {/* the lightbox's dimming; a click on it closes the window */}
        <Dialog.Backdrop forceRender className={styles.backdrop} />
        <Dialog.Popup
          ref={popupRef}
          className={cn(styles.window, className)}
          data-placed={placed || undefined}
          style={style}
        >
          {/* the edges and corners to resize it from: thin strips just inside the border, unseen */}
          {EDGES.map((edge) => (
            <div key={edge} className={styles.edge} data-edge={edge} onPointerDown={onResizeStart(edge)} aria-hidden="true" />
          ))}
          <div className={styles.titleBar} onPointerDown={onMoveStart} onDoubleClick={onTitleDoubleClick}>
            <Dialog.Title className={styles.title}>
              {icon}
              {title}
            </Dialog.Title>
            <div className={styles.controls}>
              <Dialog.Close
                render={<Button variant="ghost" size="icon-sm" className={styles.control} aria-label="Close window" />}
              >
                <XIcon />
              </Dialog.Close>
            </div>
          </div>
          {(toolbar || hasMenu) && (
            <div className={styles.toolbar}>
              {toolbar}
              {hasMenu && (
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={<Button variant="ghost" size="icon-sm" className={styles.menuButton} aria-label="More options" />}
                  >
                    <EllipsisIcon />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">{items}</DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          )}
          <div className={styles.body}>{children}</div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
