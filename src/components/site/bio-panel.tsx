"use client";

import { useEffect, useRef, useState } from "react";
import NextLink from "next/link";
import { H2, Paragraph } from "@/components/typography";
import { NAME_DOTS } from "@/lib/name-dots";
import { PORTRAIT_DOTS } from "@/lib/portrait-dots";
import { DotIcon, type DotIconName } from "./dot-icon";
import { Panel, PanelClose, PanelContent, PanelTitle } from "./panel";
import { ParticleImage } from "./particle-image";
import { ParticleTitle } from "./particle-title";
import { TitleTrigger } from "./title-trigger";
import styles from "./bio-panel.module.css";

// DRAFT COPY, from the About page, to rewrite in Jay's own words: the few things worth knowing first
const FACTS = [
  "I'm a software developer building powerful webapps with TypeScript",
  "Former tax accountant who transitioned to software development",
  "Outside of all that, I enjoy running, hiking, fitness, and the outdoors!",
];

// Where to reach me, as on the contact page
const CONTACT: { href: string; label: string; icon: DotIconName }[] = [
  { href: "mailto:jay@jaygriff.com", label: "Email", icon: "mail" },
  { href: "https://github.com/jaygriffinjay", label: "GitHub", icon: "github" },
  { href: "https://linkedin.com/in/jaygriffinjay", label: "LinkedIn", icon: "linkedin" },
  { href: "/resume", label: "Resume", icon: "resume" },
];

/**
 * My bio, opened from the homepage's heading: one page, drawn as a dot matrix display, everything blue. My name and
 * portrait in dots, icons in dots (DotIcon), dotted outlines and the mono font, the look the contact page has too. A
 * sheet of paper in a modal, on a phone too.
 */
export function BioPanel({
  tagline,
}: {
  /** The line about the site, under the portrait */
  tagline: string;
}) {
  return (
    <Panel modal>
      <TitleTrigger label="About Jay Griffin" />
      <PanelContent shape="paper">
        <Bio tagline={tagline} />
      </PanelContent>
    </Panel>
  );
}

/** My portrait in live dots, as big as the room the card gives it, which scales with the card, up to 192px. A whole number
 * of dots across, 3px apart */
function Portrait() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const room = ref.current;
    if (!room) return;
    const observer = new ResizeObserver(() => setWidth(Math.min(192, Math.floor(room.clientHeight / 3) * 3)));
    observer.observe(room);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className={styles.portrait}>
      {width > 0 && (
        <ParticleImage dots={PORTRAIT_DOTS} width={width} style={{ round: true, gap: 3 }} label="Jay Griffin" />
      )}
    </div>
  );
}

/** What's on the sheet: my name, portrait, the line about the site, the facts, where to reach me and the About page */
function Bio({ tagline }: { tagline: string }) {
  return (
    <div className={styles.frame}>
      <PanelClose className={styles.close} aria-label="Close">
        <DotIcon name="close" />
      </PanelClose>
      <div className={styles.heading}>
        <PanelTitle render={<H2 className={styles.name} />}>
          <span className={styles.srOnly}>Jay Griffin</span>
          <ParticleTitle text="Jay Griffin" grid={NAME_DOTS} />
        </PanelTitle>
        <Paragraph className={styles.subtitle}>Webdev</Paragraph>
      </div>

      <Portrait />

      <Paragraph className={styles.tagline}>{tagline}</Paragraph>
      <ul className={styles.facts}>
        {FACTS.map((fact) => (
          <li key={fact} className={styles.fact}>
            <DotIcon name="chevron" className={styles.bullet} />
            {fact}
          </li>
        ))}
      </ul>

      <ul className={styles.contact}>
        {CONTACT.map(({ href, label, icon }) => (
          <li key={label}>
            {href.startsWith("/") ? (
              <NextLink href={href} className={styles.button}>
                <DotIcon name={icon} />
                {label}
              </NextLink>
            ) : (
              <a href={href} target="_blank" rel="noopener noreferrer" className={styles.button}>
                <DotIcon name={icon} />
                {label}
              </a>
            )}
          </li>
        ))}
      </ul>
      <NextLink href="/about" className={styles.about}>
        <span className={styles.aboutLabel}>The whole story, on my About page</span>
        <DotIcon name="arrowUpRight" className={styles.arrow} />
      </NextLink>
    </div>
  );
}
