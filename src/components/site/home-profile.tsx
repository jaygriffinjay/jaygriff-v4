import Image from "next/image";
import NextLink from "next/link";
import { Paragraph, Title } from "@/components/typography";
import { PORTRAIT } from "@/lib/site-images";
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
      <Paragraph className={styles.tagline}>
        {BIO}{" "}
        <NextLink href="/about" className={styles.link}>
          More
        </NextLink>
      </Paragraph>
    </section>
  );
}
