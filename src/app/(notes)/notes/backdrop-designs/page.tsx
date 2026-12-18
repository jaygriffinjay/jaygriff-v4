// goatboat: e2872253-cdef-4a91-94f4-782b98ce6813
import NextLink from "next/link";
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
      <Paragraph>
        The corner glows that used to sit behind the site's pages came to look like a screen's backlight bleeding, the
        longer you looked: violet haze from the top left and bottom right is just where an IPS panel glows. These are
        the backdrops tried instead. Grain won: good looking, and it leaves the sheet flat, which what's drawn on it
        relies on. A backdrop only shows at full size, behind a real page, so each is tried there, with the Backdrop tool
        in the dev menu (the wrench in the bottom left, in development only). Switch it on, then step through them with
        its arrows or [ and ], or follow the links here, which open a page with that one. The choice stays as you move
        between pages. Backdrops show from the wide breakpoint up, so try them in a desktop window.
      </Paragraph>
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
