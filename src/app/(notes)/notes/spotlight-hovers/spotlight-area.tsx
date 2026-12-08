"use client";

/**
 * Tracks the pointer over anything inside it that matches `target` (by default, anything marked `data-spotlight`),
 * writing where it is to CSS variables on that element itself: --mx and --my in px from the element's top left, and
 * --vx and --vy in px from the window's (for a link across lines, whose lines each paint their own background: a
 * gradient fixed to the window lines up on all of them). --uy is the bottom of the line of the element under the
 * pointer, from the window's top: where a wrapped link's underline is on that line, so a revealed stretch of underline
 * shows on that line only. A `target` selector lets it track the site's own components (a card, a tile), which carry
 * no marker of their own. No state, so no re-renders: the CSS module draws the spotlight from the variables.
 */
export function SpotlightArea({
  children,
  className,
  target = "[data-spotlight]",
}: {
  children: React.ReactNode;
  className?: string;
  target?: string;
}) {
  const track = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>(target);
    if (!el || !e.currentTarget.contains(el)) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${(e.clientX - rect.left).toFixed(1)}px`);
    el.style.setProperty("--my", `${(e.clientY - rect.top).toFixed(1)}px`);
    el.style.setProperty("--vx", `${e.clientX.toFixed(1)}px`);
    el.style.setProperty("--vy", `${e.clientY.toFixed(1)}px`);
    // The line under the pointer: one box per line for an inline that wraps, else the element's own box
    const line = [...el.getClientRects()].find((r) => e.clientY >= r.top && e.clientY <= r.bottom) ?? rect;
    el.style.setProperty("--uy", `${line.bottom.toFixed(1)}px`);
  };

  return (
    <div className={className} onPointerMove={track}>
      {children}
    </div>
  );
}
