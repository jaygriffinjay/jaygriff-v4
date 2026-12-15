import Image from "next/image";
import NextLink from "next/link";
import { FileTextIcon, GithubIcon, LinkedinIcon, MailIcon, PlusIcon } from "lucide-react";
import { Paragraph, Title } from "@/components/typography";
import { PORTRAIT } from "@/lib/site-images";
import { AsidePanel } from "./aside-panel";
import styles from "./home-profile.module.css";

/** The homepage's title: in search results, link previews and on its share card */
export const HOME_TITLE = "Jay Griffin – Web Developer";

/** My bio for search results and link previews: the homepage's meta description and its share card's text. It introduces me, since there it's all a stranger sees. */
export const BIO =
  "Hi, I'm Jay, a web developer. On here I document my work, share my thoughts, and maybe even post some personal stuff.";

/** The line under my picture on the homepage, where the header has already said who I am. */
const TAGLINE =
  "Welcome to my website where I document my work, share my thoughts, and maybe even post some personal stuff!";

/**
 * Who I am, beside the feed: my picture, centred, then a line about the site. Above the feed on a narrow screen. The
 * name is the header's already, so here it's only the page's h1, for screen readers and search.
 */
export function HomeProfile() {
  return (
    <section className={styles.profile} aria-label="About Jay Griffin">
      <Title className={styles.name}>Jay Griffin</Title>
      {/* The portrait opens the card; its alt names the button */}
      <AsidePanel
        title="Jay Griffin"
        subtitle="Computer nerd"
        className={styles.photoButton}
        trigger={
          <>
            <Image
              src={PORTRAIT}
              alt="About Jay Griffin"
              width={160}
              height={160}
              quality={100}
              priority
              sizes="5rem"
              className={styles.photo}
            />
            {/* a blue plus on its lower right, so it reads as something with more behind it */}
            <span className={styles.badge} aria-hidden="true">
              <PlusIcon />
            </span>
          </>
        }
      >
        <BioCard />
      </AsidePanel>
      <Paragraph className={styles.tagline}>{TAGLINE}</Paragraph>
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

/** What the portrait opens: a bigger portrait, the few facts worth knowing first, where to reach me, and the way to the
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
