// goatboat: 0f83545e-47ca-4046-b291-172c1cc1ff76
import NextLink from "next/link";
import { FullBleed } from "@/components/layout/FullBleed";
import { Callout } from "@/components/site/callout";
import { DotIcon, type DotIconName } from "@/components/site/dot-icon";
import { Logo3d } from "@/components/site/logo-3d";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { H2, InlineCode, Muted, Paragraph, Text } from "@/components/typography";
import styles from "./page.module.css";

const LINKS: { label: string; href: string; icon: DotIconName }[] = [
  { label: "Contact", href: "/contact", icon: "mail" },
  { label: "GitHub", href: "https://github.com/jaygriffinjay", icon: "github" },
  { label: "LinkedIn", href: "https://linkedin.com/in/jaygriffinjay", icon: "linkedin" },
  { label: "My Stack", href: "/my-stack", icon: "laptop" },
  { label: "Source", href: "/source", icon: "code" },
  { label: "License", href: "/license", icon: "copyright" },
];

type Design = "icons" | "arrows" | "leaving" | "box" | "dottedBox";

/** What a design puts before or after a link's word */
function Decorated({ design, link }: { design: Design; link: (typeof LINKS)[number] }) {
  const { label, href, icon } = link;
  return (
    <>
      {design === "icons" && <DotIcon name={icon} />}
      {label}
      {(design === "arrows" || (design === "leaving" && href.startsWith("http"))) && <DotIcon name="arrowUpRight" />}
      {design === "box" && <Text className={styles.box} aria-hidden />}
      {design === "dottedBox" && <DotIcon name="boxArrow" />}
    </>
  );
}

/** The site's footer (footer.tsx) with its links in one of the designs */
function Footer({ design }: { design: Design }) {
  return (
    <FullBleed>
      <div className={styles.footer}>
        <Logo3d className={styles.logo} />
        <div className={styles.links}>
          {LINKS.map((link) => (
            <NextLink key={link.href} href={link.href} className={styles.link}>
              <Decorated design={design} link={link} />
            </NextLink>
          ))}
        </div>
      </div>
    </FullBleed>
  );
}

/** A test page: what to put beside the footer's links, now that they're one row with no headings or chevrons. */
export default function FooterLinksPage() {
  return (
    // the site's frame, with no columns beside the page: a full-width block needs it centred
    <PageLayout hideRelated hideToc siteFrame>
      <PageHeader title="Footer links" intro="What to put beside the links in the footer." />
      <Callout kind="note" title="TL;DR">
        <Paragraph>
          Five ways to decorate the footer's row of links. The winner: each link's own icon, which is in the real footer
          now.
        </Paragraph>
      </Callout>
      <Paragraph>
        Each of these is the site's footer with something added to its links. Hover over a link to see it whiten.
      </Paragraph>

      <H2>Icons (chosen)</H2>
      <Muted>Each link's own icon, the same ones as in the menu's About and Contact boxes.</Muted>
      <Footer design="icons" />

      <H2>Arrows</H2>
      <Muted>The up-right arrow after every link, as on the contact page.</Muted>
      <Footer design="arrows" />

      <H2>Arrows on the links that leave</H2>
      <Muted>The same arrow, but only on GitHub and LinkedIn, so it says something: this one goes to another site.</Muted>
      <Footer design="leaving" />

      <H2>Box and arrow</H2>
      <Muted>
        The icon that ends a link made only of <InlineCode>code</InlineCode>, exactly as it is there.
      </Muted>
      <Footer design="box" />

      <H2>Box and arrow, in dots</H2>
      <Muted>The same icon drawn in dots, to go with the rest of the site.</Muted>
      <Footer design="dottedBox" />
    </PageLayout>
  );
}
