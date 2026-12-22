---
description: "Use when anything should differ between mobile and desktop, or between narrow and wide windows. Covers the device check, the width breakpoint, and drawers vs modals."
applyTo: "**/*.{tsx,ts,css}"
paths: ["**/*.{tsx,ts,css}"]
---

# Mobile, desktop and width

Three separate questions. Never use one as a stand-in for another.

| Question | Answer with | Defined in |
| --- | --- | --- |
| **Is the main input a finger?** A phone or tablet, versus a mouse or trackpad | `touch:` in CSS; `matches("touch")` / `useMedia("touch")` from `@/lib/device` | `globals.css`, `src/lib/device.ts` |
| **Is it a phone in the hand?** Touch, and the screen's shorter side under 600px | `handheld:` in CSS; `matches("handheld")` / `useMedia("handheld")` | `globals.css`, `src/lib/device.ts` |
| **How much room does the page have?** | `wide:` (56rem) in CSS | `globals.css` |
| **How much room does this component have?** | A container query | The component's module |

| | Drawer or modal | Hover-revealed controls |
| --- | --- | --- |
| Phone, either way up | Drawer (modal with `<Panel modal>`) | Always visible |
| Tablet | Modal | Always visible |
| Tablet with a trackpad | Modal | On hover |
| Desktop, any window width | Modal | On hover |

## Rules

1. **Input-dependent behaviour uses `touch:`.** Controls that always show instead of on hover, 16px inputs, tap targets. A touch laptop and an iPad with a trackpad are not touch: their main input is the trackpad.
2. **One-handed, small-screen behaviour uses `handheld:`.** A drawer from the bottom instead of a modal, thumb-reach placement. A tablet is touch but not handheld; a desktop is never handheld, however narrow its window.
3. **Layout follows the width.** Columns, the sticky header, the contents beside the article: use `wide:`.
4. **Never write the queries by hand.** No `(hover: none)`, `(pointer: coarse)` or `matchMedia` with a device query outside `globals.css` and `src/lib/device.ts`. In a CSS module, use `@apply touch:…` or nest `@variant touch { … }` inside the rule.
5. **Anything that opens over the page uses `Panel`** (`src/components/site/panel.tsx`): a drawer on a handheld, a centred modal everywhere else. For a card to look at rather than a list to pick from, `<Panel modal>` makes it a modal on a handheld too. Don't choose between `Dialog` and `Drawer` yourself.
6. **Prefer CSS for what's on screen from the start.** `useMedia()` says no on the server and in the first render, so a phone renders once as a desktop. That's fine for what opens after a tap; for what's visible on load, use the CSS variants, which don't flash.

## Testing

Check a phone (portrait and landscape), a tablet, and a desktop at a narrow and a wide window. Browser dev tools' device mode switches the pointer to coarse, so it covers phones and tablets without one.
