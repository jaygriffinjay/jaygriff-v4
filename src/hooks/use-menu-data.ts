"use client";

import { useEffect, useState } from "react";
import type { MenuData } from "@/lib/menu";

/** The menu's data: null while it loads, "failed" if it couldn't be */
export type Loaded = MenuData | "failed" | null;

// Asked for once, the first time a menu opens (the phone's, or a navbar dropdown), and kept while the site is open
let loaded: MenuData | null = null;
let request: Promise<MenuData> | null = null;

/** Asks for the menu's data, if it hasn't been: useMenuData does, and so can whatever knows a menu is about to open */
export function loadMenu() {
  if (loaded) return Promise.resolve(loaded);
  request ??= fetch("/api/menu")
    .then((res) => {
      if (!res.ok) throw new Error(`/api/menu: ${res.status}`);
      return res.json() as Promise<MenuData>;
    })
    .then((data) => (loaded = data))
    // so the next time it opens, it tries again
    .finally(() => (request = null));
  return request;
}

/** What the menu's sections show (src/lib/menu.ts) */
export function useMenuData(): Loaded {
  const [data, setData] = useState<Loaded>(loaded);
  useEffect(() => {
    if (loaded) return;
    let live = true;
    loadMenu().then(
      (menu) => live && setData(menu),
      () => live && setData("failed"),
    );
    return () => {
      live = false;
    };
  }, []);
  return data;
}
