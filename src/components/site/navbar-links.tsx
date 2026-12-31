"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { STAY_PUT, useSteadyPopover } from "@/hooks/use-steady-popover";
import { DotIcon } from "./dot-icon";
import { MobileMenu } from "./mobile-menu";
import { navRoutes } from "./nav";
import { NavDropdownLink, NavDropdowns } from "./nav-dropdowns";
import styles from "./navbar-links.module.css";

/**
 * The navbar's links, each with its section in a dropdown under a mouse (nav-dropdowns.tsx), and its buttons. The links
 * run along the bar while they all fit; once one would run into the bar's end, they're all hidden, and the menu has
 * them. Below the navlinks breakpoint (globals.css) they're always hidden, as the layouts show them in a row under the
 * bar there. At the end, at every width, the chevron that opens the menu (mobile-menu.tsx), after the layout's own
 * switches, if it has any (`layout`, the notes').
 */
export function NavbarLinks({ layout }: { layout?: React.ReactNode }) {
  const navRef = useRef<HTMLElement>(null);
  const [fit, setFit] = useState(true);

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    // Hidden links keep their place in the row (visibility, not display), so they can be measured at any time. All or
    // none: once the last link has no room, they all go, rather than leaving a few of them
    const measure = () => {
      const end = nav.getBoundingClientRect().right - parseFloat(getComputedStyle(nav).paddingRight);
      const last = nav.querySelector("li:last-child");
      setFit(!last || last.getBoundingClientRect().right <= end + 0.5);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    // The links' widths change once the web font arrives
    let live = true;
    document.fonts?.ready.then(() => live && measure());
    return () => {
      live = false;
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <nav ref={navRef} aria-label="Primary" className={styles.nav}>
        <NavDropdowns>
          <ul className={styles.list} data-hidden={!fit || undefined}>
            {navRoutes.map((route) => (
              <li key={route.href} className={styles.item}>
                <NavDropdownLink label={route.label} href={route.href} className={styles.link} />
              </li>
            ))}
          </ul>
        </NavDropdowns>
      </nav>

      <div className={styles.buttons}>
        {layout && <LayoutButton>{layout}</LayoutButton>}
        <MobileMenu />
      </div>
    </>
  );
}

/** A layout's switches (the notes' sidebar and contents), in a popover from a button of their own. It closes when the page
 * scrolls, as the links' cards do */
function LayoutButton({ children }: { children: React.ReactNode }) {
  return (
    <Popover {...useSteadyPopover()}>
      <PopoverTrigger className={styles.layoutButton} aria-label="Layout">
        <DotIcon name="columns" />
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        collisionAvoidance={STAY_PUT}
        aria-label="Layout"
        className={styles.popover}
      >
        {children}
      </PopoverContent>
    </Popover>
  );
}
