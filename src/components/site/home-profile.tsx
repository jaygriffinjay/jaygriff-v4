import NextLink from "next/link";
import { X } from "lucide-react";
import { Paragraph, Title } from "@/components/typography";
import { dismissHomeTagline } from "./infinite-feed-actions";
import styles from "./home-profile.module.css";

export function HomeProfile({ showTagline }: { showTagline: boolean }) {
  return (
    <section className={styles.profile} aria-label="Jay Griffin profile">
      {/* The wordmark in the banner is the visible name; this keeps the page's h1 */}
      <Title className={styles.srOnly}>Jay Griffin</Title>
      {showTagline && (
        <form action={dismissHomeTagline} className={styles.taglineMessage}>
          <Paragraph className={styles.tagline}>
            Welcome to my website where I do my work and publish it too! On here I document my
            development work, share my thoughts, and maybe even post some personal stuff.{" "}
            <NextLink href="/about" className={styles.learnMore}>
              More
            </NextLink>
          </Paragraph>
          <button
            type="submit"
            className={styles.dismissTagline}
            aria-label="Dismiss introduction"
            title="Dismiss introduction"
          >
            <X aria-hidden="true" />
          </button>
        </form>
      )}
    </section>
  );
}