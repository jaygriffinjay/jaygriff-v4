/**
 * The notes layout's two columns that can be hidden from its menu (notes-settings.tsx): the sidebar and the right
 * rail. The choice is kept in localStorage and shown on <html> as an attribute per column, which the layout's CSS
 * reads (docs-layout.module.css, toc-disclosure.module.css). Shared by the menu and the root layout's script.
 */

export type NotesColumn = "sidebar" | "rail";

/** Whether each column shows; both do unless hidden */
export type NotesColumns = Record<NotesColumn, boolean>;

/** Where the choice is kept */
export const NOTES_LAYOUT_KEY = "notes-layout";

/** The attribute on <html> for each column, set to "hidden" while it's hidden */
export const NOTES_COLUMN_ATTRIBUTE: Record<NotesColumn, string> = {
  sidebar: "data-notes-sidebar",
  rail: "data-notes-rail",
};

/** Puts the attributes on <html> for the columns hidden */
export function applyNotesColumns(columns: NotesColumns) {
  const html = document.documentElement;
  for (const column of Object.keys(NOTES_COLUMN_ATTRIBUTE) as NotesColumn[]) {
    if (columns[column]) html.removeAttribute(NOTES_COLUMN_ATTRIBUTE[column]);
    else html.setAttribute(NOTES_COLUMN_ATTRIBUTE[column], "hidden");
  }
}

/** Run in <head> before the page paints, so a hidden column never shows for a moment on load */
export const NOTES_LAYOUT_SCRIPT = `try{var c=JSON.parse(localStorage.getItem(${JSON.stringify(NOTES_LAYOUT_KEY)})||"{}"),a=${JSON.stringify(NOTES_COLUMN_ATTRIBUTE)};for(var k in a)if(c[k]===false)document.documentElement.setAttribute(a[k],"hidden")}catch(e){}`;
