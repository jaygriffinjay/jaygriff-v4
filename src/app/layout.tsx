import type { Viewport } from "next";
import "./globals.css";
import { fontVariables } from "./fonts";
import { TooltipProvider } from "@/components/ui/tooltip";
import { MobileMenuProvider } from "@/components/site/mobile-menu";
import { NOTES_LAYOUT_SCRIPT } from "@/lib/notes-layout";
import { currentPageMetadata } from "@/lib/page-meta";
import styles from "./layout.module.css";
import { Analytics } from "@vercel/analytics/next";

// Every page's <head> comes from its goatboat row, found by the current path
export const generateMetadata = currentPageMetadata;

// The browser's own bars (Safari's toolbar on iOS) take the page's colour from this, instead of guessing it from what's on screen; otherwise a drawer at the bottom can leave its lighter colour behind after it closes. Keep in step with --background in globals.css
export const viewport: Viewport = {
  themeColor: "#1a1a24",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // The dev menu and its tools (src/devtools), in development only: the check is fixed when the site is built, so a
  // production build never imports them
  const DevTools = process.env.NODE_ENV === "development" ? (await import("@/devtools/devtools")).DevTools : null;

  return (
    // font variables live on <html> so :root theme vars like --font-mono can resolve them. The script below may add
    // the notes layout's attributes to it before React loads, which isn't a mismatch to warn about
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        {/* the notes columns hidden from their menu stay hidden from the first paint (lib/notes-layout.ts) */}
        <script dangerouslySetInnerHTML={{ __html: NOTES_LAYOUT_SCRIPT }} />
      </head>
      <body className={styles.body}>
        <TooltipProvider>
          <MobileMenuProvider>{children}</MobileMenuProvider>
        </TooltipProvider>
        <Analytics />
        {DevTools && <DevTools />}
      </body>
    </html>
  );
}
