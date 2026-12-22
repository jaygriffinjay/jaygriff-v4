import { BioPanel } from "./bio-panel";
import { ArticleHeader } from "./page-header";
import styles from "./home-profile.module.css";

/** The homepage's title: in search results, link previews and on its share card */
export const HOME_TITLE = "Jay Griffin – Web Developer";

/** My bio for search results and link previews: the homepage's meta description and its share card's text. It introduces me, since there it's all a stranger sees. */
export const BIO =
  "Hi, I'm Jay, a web developer. On here I document my work, share my thoughts, and maybe even post some personal stuff.";

/** The line about the site, in the bio the homepage's plus opens, under my portrait (the mock home page shows it
 * too). */
export const TAGLINE =
  "Welcome to my website where I document my work, share my thoughts, and maybe even post some personal stuff!";

/**
 * The homepage's heading, as the main sections' (ArticleHeader): my name big in dots, at the end of its row a dimmed
 * plus, in dots too, that opens my bio (BioPanel), then the dissolving rule. Over both columns, so on a narrow screen
 * it heads the page above the asides.
 */
export function HomeHeader() {
  return (
    <div className={styles.header}>
      <ArticleHeader
        title="Jay Griffin"
        particles
        action={<BioPanel tagline={TAGLINE} />}
      />
    </div>
  );
}
