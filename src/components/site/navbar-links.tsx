"use client";

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import NextLink from "next/link";
import { CapsLabel } from "@/components/typography";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { DotIcon } from "./dot-icon";
import { MobileMenu } from "./mobile-menu";
import { navRoutes } from "./nav";
import { NavDropdownLink, NavDropdowns } from "./nav-dropdowns";
import styles from "./navbar-links.module.css";

// How many of the navbar's links fit, from the first; kept here so a menu elsewhere on the page (the notes sidebar's)
// can list the ones that don't
let fitting = navRoutes.length;
const listeners = new Set<() => void>();

function setFitting(count: number) {
  if (count === fitting) return;
  fitting = count;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function useFitting() {
  return useSyncExternalStore(
    subscribe,
    () => fitting,
    () => navRoutes.length,
  );
}

/**
 * The navbar's links, each with its section in a dropdown under a mouse (nav-dropdowns.tsx), and its menu buttons. The
 * links run along the bar while they all fit; once one would run into the bar's end, they're all hidden and the menu
 * lists them. Below the navlinks breakpoint (globals.css) they're always hidden, as the layouts show them in a row under
 * the bar there. On a phone the menu button opens the full-screen menu (mobile-menu.tsx), which has every section. From the wide breakpoint up the menu button is a popover (MenuButton):
 * always on the notes, for `menu`, their layout switches; elsewhere only once the links have had to be hidden.
 */
export function NavbarLinks({ menu }: { menu?: React.ReactNode }) {
  const navRef = useRef<HTMLElement>(null);
  const fits = useFitting();

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    // Hidden links keep their place in the row (visibility, not display), so every link can be measured at any time
    const measure = () => {
      const end = nav.getBoundingClientRect().right - parseFloat(getComputedStyle(nav).paddingRight);
      let count = 0;
      for (const item of nav.querySelectorAll("li")) {
        if (item.getBoundingClientRect().right > end + 0.5) break;
        count++;
      }
      // All or none: once one link has to go, they all go, rather than leaving a few of them
      setFitting(count < navRoutes.length ? 0 : count);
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

  // The desktop button: on the notes for their switches, or, on other pages, for hidden links
  const show = menu ? "notes" : fits < navRoutes.length ? "overflow" : undefined;

  return (
    <>
      <nav ref={navRef} aria-label="Primary" className={styles.nav}>
        <NavDropdowns>
          <ul className={styles.list}>
            {navRoutes.map((route, index) => (
              <li key={route.href} className={styles.item} data-hidden={index >= fits || undefined}>
                <NavDropdownLink label={route.label} href={route.href} className={styles.link} />
              </li>
            ))}
          </ul>
        </NavDropdowns>
      </nav>

      <MenuButton menu={menu} className={styles.barButton} show={show} />
      <MobileMenu />
    </>
  );
}

/**
 * The desktop menu: the dotted chevron at the navbar's end, opening a popover with the links that didn't fit, then `menu`,
 * what a layout adds (the notes' layout switches).
 */
function MenuButton({ menu, className, show }: { menu?: React.ReactNode; className?: string; show?: string }) {
  const [open, setOpen] = useState(false);
  const hidden = navRoutes.slice(useFitting());

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className={cn(styles.trigger, className)} data-show={show} aria-label="Open menu">
        <DotIcon name="chevronBold" />
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} aria-label="Menu" className={styles.popover}>
        {hidden.length > 0 && (
          <section className={styles.group}>
            <h2 className={styles.heading}>
              <CapsLabel>Pages</CapsLabel>
            </h2>
            <ul className={styles.menuList}>
              {hidden.map((route) => (
                <li key={route.href}>
                  <NextLink href={route.href} className={styles.menuLink} onClick={() => setOpen(false)}>
                    {route.label}
                  </NextLink>
                </li>
              ))}
            </ul>
          </section>
        )}
        {menu}
      </PopoverContent>
    </Popover>
  );
}
