"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import type { NotesNav } from "@/lib/goatboat";
import { DotIcon } from "./dot-icon";
import { NavPanel } from "./nav-panel";
import { NotesList } from "./notes-list";
import { usePanelKind } from "./panel";
import { ProjectSwitcher, WhereYouAre, type SwitcherProps } from "./project-switcher";
import styles from "./notes-bar.module.css";

type Props = {
  nav: NotesNav;
  switcher?: SwitcherProps;
  /** What the button shows and its class, in place of the standard bar. */
  trigger?: React.ReactNode;
  triggerClassName?: string;
};

/** Opens a panel with every section and page of the project whose notes you're reading, and the sidebar's switcher. */
export function NotesBar(props: Props) {
  const pathname = usePathname();
  return <NotesBarPanel key={pathname} {...props} />;
}

function NotesBarPanel({ nav, switcher, trigger, triggerClassName }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <NavPanel
      open={open}
      onOpenChange={setOpen}
      triggerClassName={triggerClassName ?? styles.bar}
      trigger={
        trigger ?? (
          <>
            <DotIcon name="folder" />
            {/* the project you're in, by name, so it reads as where you are */}
            <span className={styles.name}>
              {nav.project.index ? (
                "Notes by project"
              ) : nav.project.unfiled ? (
                `More in ${nav.project.title}`
              ) : (
                <>
                  <span className={styles.srOnly}>Notes in </span>
                  {switcher ? <WhereYouAre {...switcher} /> : nav.project.title}
                </>
              )}
            </span>
          </>
        )
      }
      // In the modal the switcher across the header says what the list is; the drawer keeps the label for now
      eyebrow="Notes"
      eyebrowDrawerOnly
      title={nav.project.title}
      subtitle={nav.project.tagline}
      heading={switcher && <PanelSwitcher {...switcher} />}
      closeLabel="Close notes"
    >
      <PanelNotes nav={nav} />
    </NavPanel>
  );
}

/** The switcher as the panel's title: across the whole header in the modal, only as wide as the name in the drawer. */
function PanelSwitcher(props: SwitcherProps) {
  return <ProjectSwitcher {...props} size={usePanelKind() === "modal" ? "wide" : "heading"} />;
}

/** The notes list, roomy in the modal, which has the room for headings and body-size pages; as in the sidebar in the drawer. */
function PanelNotes({ nav }: { nav: NotesNav }) {
  return <NotesList nav={nav} roomy={usePanelKind() === "modal"} />;
}
