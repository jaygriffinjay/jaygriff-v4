// goatboat: e2872253-cdef-4a91-94f4-782b98ce6813
import NextLink from "next/link";
import { Callout } from "@/components/site/callout";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { H2, Paragraph } from "@/components/typography";
import { BACKDROPS } from "@/devtools/backdrop/options";
import styles from "./page.module.css";

// The backdrop pages to try each one on: the home page, a wall of cards and a long page
const PAGES = [
  { name: "Home", href: "/" },
  { name: "Games", href: "/games" },
  { name: "Projects", href: "/projects" },
  { name: "About", href: "/about" },
];

/** Backdrop designs: other backdrops for the (site) pages, each tried on the real pages with the dev menu's Backdrop tool. */
export default function BackdropDesignsPage() {
  return (
    <PageLayout>
      <PageHeader />
      <Callout kind="note" title="TL;DR">
        <Paragraph>
          This is a design test from building this site. The dark background behind the pages used to have two faint
          purple glows in the corners, and after a while they looked like a monitor's backlight leaking. So I tried 26
          other backgrounds, listed below, by switching between them live on the real pages. A film-like grain won, at
          the stronger of its strengths, and it's what you see behind the pages now. The page is kept as a record of what was tried; the switching
          tool only runs on my machine, so the links below just open the pages as they are.
        </Paragraph>
      </Callout>
      {BACKDROPS.map((backdrop, i) => (
        <section key={backdrop.id}>
          <H2>
            {i + 1}. {backdrop.name}
          </H2>
          <Paragraph>{backdrop.note}</Paragraph>
          <Paragraph>
            Try it on{" "}
            {PAGES.map((page, j) => (
              <span key={page.href}>
                {j > 0 && (j === PAGES.length - 1 ? " or " : ", ")}
                <NextLink href={`${page.href}?backdrop=${backdrop.id}`} className={styles.link}>
                  {page.name}
                </NextLink>
              </span>
            ))}
            .
          </Paragraph>
        </section>
      ))}
    </PageLayout>
  );
}
