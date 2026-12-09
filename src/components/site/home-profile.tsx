import Image from "next/image";
import NextLink from "next/link";
import { FileTextIcon, GithubIcon, LinkedinIcon, MailIcon } from "lucide-react";
import { Paragraph, Title } from "@/components/typography";
import { PORTRAIT } from "@/lib/site-images";
import { AsidePanel } from "./aside-panel";
import styles from "./home-profile.module.css";

/** My bio, word for word; the homepage's meta description too. */
export const BIO =
  "Welcome to my website where I do my work and publish it too! On here I document my development work, share my thoughts, and maybe even post some personal stuff.";

/**
 * Who I am, beside the feed: my picture, centred, then a line about the site. Above the feed on a narrow screen. The
 * name is the header's already, so here it's only the page's h1, for screen readers and search.
 */
export function HomeProfile() {
  return (
    <section className={styles.profile} aria-label="About Jay Griffin">
      <Title className={styles.name}>Jay Griffin</Title>
      {/* The portrait with About me under it above the feed; beside the feed the chip moves to the bottom right */}
      <div className={styles.side}>
        <Image
          src={PORTRAIT}
          alt="Jay Griffin"
          width={160}
          height={160}
          quality={100}
          priority
          sizes="5rem"
          className={styles.photo}
        />
        <AsidePanel label="About me" title="Jay Griffin" subtitle="Computer nerd" className={styles.more}>
          <BioCard />
        </AsidePanel>
      </div>
      <Paragraph className={styles.tagline}>{BIO}</Paragraph>
    </section>
  );
}

// DRAFT COPY, from the About page, to rewrite in Jay's own words: the few things worth knowing first
const FACTS = [
  "I'm a software developer building powerful webapps with TypeScript",
  "Former tax accountant who transitioned to software development",
  "Outside of all that, I enjoy running, hiking, fitness, and the outdoors!",
];

// Where to reach me, as on the contact page
const CONTACT = [
  { href: "mailto:jay@jaygriff.com", label: "Email", icon: MailIcon },
  { href: "https://github.com/jaygriffinjay", label: "GitHub", icon: GithubIcon },
  { href: "https://linkedin.com/in/jaygriffinjay", label: "LinkedIn", icon: LinkedinIcon },
  { href: "/resume", label: "Resume", icon: FileTextIcon },
];

/** What "About me" opens: a bigger portrait, the few facts worth knowing first, where to reach me, and the way to the
 * whole story on the About page. The business card, where /about is the long read. */
function BioCard() {
  return (
    <div className={styles.card}>
      <Image src={PORTRAIT} alt="" width={240} height={240} quality={100} sizes="7.5rem" className={styles.cardPhoto} />
      <ul className={styles.facts}>
        {FACTS.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
      <ul className={styles.contact}>
        {CONTACT.map(({ href, label, icon: Icon }) => (
          <li key={label}>
            {href.startsWith("/") ? (
              <NextLink href={href} className={styles.contactLink}>
                <Icon aria-hidden="true" />
                {label}
              </NextLink>
            ) : (
              <a href={href} target="_blank" rel="noopener noreferrer" className={styles.contactLink}>
                <Icon aria-hidden="true" />
                {label}
              </a>
            )}
          </li>
        ))}
      </ul>
      <NextLink href="/about" className={styles.whole}>
        The whole story, on my About page
      </NextLink>
    </div>
  );
}
