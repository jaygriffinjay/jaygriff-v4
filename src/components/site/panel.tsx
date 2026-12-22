"use client";

import { createContext, useContext, useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Drawer } from "@base-ui/react/drawer";
import { Drawer as DrawerRoot, DrawerContent } from "@/components/ui/drawer";
import { useMedia } from "@/lib/device";
import { cn } from "@/lib/utils";
import styles from "./panel.module.css";

/**
 * A panel that opens over the page: a drawer from the bottom on a handheld (a phone), a centred modal everywhere else
 * (a tablet, a desktop at any window width). The one place that choice is made; anything that would be a drawer on a
 * phone uses this. With `modal`, it's a modal on a phone too, for a card to look at rather than a list to pick from.
 *
 *   <Panel open={open} onOpenChange={setOpen}>
 *     <PanelTrigger>Open</PanelTrigger>
 *     <PanelContent>
 *       <PanelTitle>Title</PanelTitle>
 *       …
 *       <PanelClose>Close</PanelClose>
 *     </PanelContent>
 *   </Panel>
 */

type Kind = "drawer" | "modal";

const PanelKind = createContext<Kind>("modal");

/** The button that opens the panel, for a modal that grows out of it */
const PanelTriggerRef = createContext<React.RefObject<HTMLButtonElement | null> | null>(null);

/** Which kind of panel this is, for parts that need to differ beyond what the panel does for them. */
export const usePanelKind = () => useContext(PanelKind);

export function Panel({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  onOpenChangeComplete,
  modal = false,
  children,
}: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Runs once the panel has finished opening or closing and released the page. */
  onOpenChangeComplete?: (open: boolean) => void;
  /** A modal on a phone too, instead of a drawer */
  modal?: boolean;
  children: React.ReactNode;
}) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [openState, setOpenState] = useState(defaultOpen);
  const open = openProp ?? openState;
  const setOpen = (next: boolean) => {
    setOpenState(next);
    onOpenChange?.(next);
  };

  // The kind is fixed while the panel is open, so turning a phone, resizing a split screen or a keyboard taking height doesn't swap it under the person
  const handheld = useMedia("handheld");
  const wanted: Kind = handheld && !modal ? "drawer" : "modal";
  const [kind, setKind] = useState(wanted);
  if (!open && kind !== wanted) setKind(wanted);

  const root =
    kind === "drawer" ? (
      <DrawerRoot open={open} onOpenChange={setOpen} onOpenChangeComplete={onOpenChangeComplete} showSwipeHandle>
        {children}
      </DrawerRoot>
    ) : (
      <Dialog.Root open={open} onOpenChange={setOpen} onOpenChangeComplete={onOpenChangeComplete}>
        {children}
      </Dialog.Root>
    );

  return (
    <PanelKind.Provider value={kind}>
      <PanelTriggerRef.Provider value={triggerRef}>{root}</PanelTriggerRef.Provider>
    </PanelKind.Provider>
  );
}

/** The button that opens the panel. */
export function PanelTrigger(props: Dialog.Trigger.Props) {
  const ref = useContext(PanelTriggerRef);
  return usePanelKind() === "drawer" ? (
    <Drawer.Trigger {...(props as Drawer.Trigger.Props)} />
  ) : (
    <Dialog.Trigger ref={ref} {...props} />
  );
}

/** Tells the modal how far its button is from the middle of the window, as --from-x and --from-y, so it can grow out of
 * it (panel.module.css, the shapes). Run as the modal is added, before it's first drawn */
function measureFrom(modal: HTMLElement | null, trigger: HTMLElement | null | undefined) {
  if (!modal || !trigger) return;
  const box = trigger.getBoundingClientRect();
  modal.style.setProperty("--from-x", `${box.x + box.width / 2 - document.documentElement.clientWidth / 2}px`);
  modal.style.setProperty("--from-y", `${box.y + box.height / 2 - window.innerHeight / 2}px`);
}

/**
 * The panel itself, with the page dimmed behind it.
 *
 * By default it's a card: a background, a border, padding, and scrolling inside when the content is long.
 * With `bare`, the content is its own surface (an expanded code block, say): the modal only centres it and sizes to it,
 * up to nearly the whole window, and the drawer's body only gives it the room; the content scrolls itself.
 */
export function PanelContent({
  bare = false,
  shape,
  surface,
  className,
  children,
}: {
  bare?: boolean;
  /** For content with a frame of its own; the modal opens out of its button. `window`: the usual size. `paper`: a tall sheet, the proportions of a letter page, as big as the window lets it be, its width in --paper-w for the content to size its type from. A drawer has no use for it */
  shape?: "window" | "paper";
  /** The drawer's own colour (the page's by default), for bare content with its own background: the strip with the swipe handle, above the content, is the drawer's, and this makes it match. iOS Safari tints its toolbar from it while the drawer is open */
  surface?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const triggerRef = useContext(PanelTriggerRef);
  if (usePanelKind() === "drawer") {
    return (
      <DrawerContent style={surface ? ({ "--drawer-surface": surface } as React.CSSProperties) : undefined}>
        <div className={cn(bare ? styles.drawerBare : styles.drawer, className)}>{children}</div>
      </DrawerContent>
    );
  }
  return (
    <Dialog.Portal>
      {/* forceRender: Base UI leaves out a nested dialog's backdrop, so a panel opened from the phone menu wouldn't dim it */}
      <Dialog.Backdrop forceRender className={styles.backdrop} />
      <Dialog.Popup
        ref={(modal: HTMLDivElement | null) => measureFrom(modal, triggerRef?.current)}
        data-shape={shape}
        className={cn(bare ? styles.modalBare : styles.modal, className)}
      >
        {children}
      </Dialog.Popup>
    </Dialog.Portal>
  );
}

export function PanelTitle(props: Dialog.Title.Props) {
  return usePanelKind() === "drawer" ? <Drawer.Title {...(props as Drawer.Title.Props)} /> : <Dialog.Title {...props} />;
}

export function PanelDescription(props: Dialog.Description.Props) {
  return usePanelKind() === "drawer" ? (
    <Drawer.Description {...(props as Drawer.Description.Props)} />
  ) : (
    <Dialog.Description {...props} />
  );
}

export function PanelClose(props: Dialog.Close.Props) {
  return usePanelKind() === "drawer" ? <Drawer.Close {...(props as Drawer.Close.Props)} /> : <Dialog.Close {...props} />;
}
