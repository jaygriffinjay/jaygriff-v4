"use client";

import { createContext, useContext, useRef, useState } from "react";
import NextLink from "next/link";
import { PreviewCard } from "@base-ui/react/preview-card";
import { loadMenu, useMenuData } from "@/hooks/use-menu-data";
import { FullscreenLayer } from "./fullscreen";
import { About, Contact, Games, Gems, Notes, Posts, Projects } from "./menu-contents";
import { useMenuPage } from "./mobile-menu";
import styles from "./nav-dropdowns.module.css";

/** The navbar links that have a dropdown: all but Home */
const labels = ["Projects", "Posts", "Notes", "Gems", "Games", "About"] as const;
type Label = (typeof labels)[number];

const hasDropdown = (label: string): label is Label => (labels as readonly string[]).includes(label);

// Long enough that crossing the navbar opens nothing, short enough not to feel like a wait; and, on the way out, time
// to come back after slipping off the card
const OPEN_AFTER = 100;
const CLOSE_AFTER = 200;

/** Closes the card once a link has been followed: one in it, or the navbar's own */
const CloseContext = createContext<(event: React.MouseEvent) => void>(() => {});

/** What's under a link: the same as in its section of the phone's menu (menu-contents.tsx). Contact, which has no link
 * of its own, is under About */
function Contents({ label }: { label: Label }) {
  const data = useMenuData();
  const { project, artifact } = useMenuPage();
  switch (label) {
    case "Projects":
      return <Projects data={data} project={project} />;
    case "Posts":
      return <Posts data={data} />;
    case "Notes":
      return <Notes data={data} />;
    case "Gems":
      return <Gems data={data} artifact={artifact} />;
    case "Games":
      return <Games data={data} artifact={artifact} />;
    case "About":
      return (
        <>
          <About />
          <Contact />
        </>
      );
  }
}

/**
 * The navbar's dropdowns: with a mouse, resting on one of the links in it (NavDropdownLink) opens a card under it with
 * what's in that section, and moving along the links moves the card. A click goes to the link's page, as ever, and so
 * does a tap: a touch screen has no hover, and has the phone's menu.
 */
export function NavDropdowns({ children }: { children: React.ReactNode }) {
  const actions = useRef<PreviewCard.Root.Actions | null>(null);
  // where a game opens fullscreen: beside the card, not in it
  const [layer, setLayer] = useState<HTMLElement | null>(null);

  // A link followed closes the card, even one to the page you're on; not one opened in a new tab
  function close(event: React.MouseEvent) {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    if ((event.target as Element).closest('a[href^="/"]')) actions.current?.close();
  }

  // An open game covers everything, so the mouse has left the card, and Escape is the game's: both would close the card
  // and take the game with it. It's still there when the game is minimized
  function onOpenChange(open: boolean, details: PreviewCard.Root.ChangeEventDetails) {
    if (open || details.reason === "imperative-action") return;
    const taken = details.reason === "escape-key" && details.event.defaultPrevented;
    if (taken || layer?.firstElementChild) details.cancel();
  }

  return (
    <CloseContext value={close}>
      <PreviewCard.Root<Label> actionsRef={actions} onOpenChange={onOpenChange}>
        {({ payload: label }) => (
          <>
            {children}
            <PreviewCard.Portal>
              {/* starting under its link, a little below the bar; the way across the gap keeps it open. The offset is
                  the card's padding and border (17px) less the link's padding (10px), so what's in the card lines up
                  with the link's first letter */}
              <PreviewCard.Positioner
                align="start"
                alignOffset={-7}
                sideOffset={8}
                collisionPadding={12}
                // short of room at the right, it slides over as far as it needs, rather than to the link's other side
                collisionAvoidance={{ align: "shift" }}
                className={styles.positioner}
              >
                <PreviewCard.Popup className={styles.card} onClick={close}>
                  <FullscreenLayer value={layer}>
                    {/* keyed, so each section starts from its beginning */}
                    <div key={label} className={styles.inside}>
                      {label && <Contents label={label} />}
                    </div>
                  </FullscreenLayer>
                </PreviewCard.Popup>
              </PreviewCard.Positioner>
              <div ref={setLayer} />
            </PreviewCard.Portal>
          </>
        )}
      </PreviewCard.Root>
    </CloseContext>
  );
}

/** One of the navbar's links, with a dropdown if its section has one */
export function NavDropdownLink({ label, href, className }: { label: string; href: string; className?: string }) {
  const close = useContext(CloseContext);
  if (!hasDropdown(label)) {
    return (
      <NextLink href={href} className={className}>
        {label}
      </NextLink>
    );
  }
  return (
    <PreviewCard.Trigger<Label>
      payload={label}
      delay={OPEN_AFTER}
      closeDelay={CLOSE_AFTER}
      className={className}
      onClick={close}
      // a head start on what the card shows; if it fails, the card asks again
      onPointerEnter={(event) => event.pointerType === "mouse" && loadMenu().catch(() => {})}
      render={<NextLink href={href} />}
    >
      {label}
    </PreviewCard.Trigger>
  );
}
