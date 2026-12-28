// goatboat: 19ccecf1-b415-4b40-851a-cea076c1d845
import NextLink from "next/link";
import { Bold, H2, List, ListItem, Paragraph } from "@/components/typography";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import styles from "./page.module.css";

const GITHUB = "https://github.com/jaygriffinjay";

/** A repository on my GitHub, by name */
function Repo({ name, children }: { name: string; children?: React.ReactNode }) {
  return (
    <a href={`${GITHUB}/${name}`} className={styles.link}>
      {children ?? name}
    </a>
  );
}

/** Where my code lives: what's open, what isn't, and what each part does. */
export default function SourcePage() {
  return (
    <PageLayout hideRelated hideToc>
      <PageHeader intro="Where the code behind this site lives, what's open, and what isn't." />

      <H2>The short version</H2>
      <List>
        <ListItem>
          <Bold>This site is open source.</Bold> The code is on GitHub, at <Repo name="jaygriff-v4" />.
        </ListItem>
        <ListItem>
          <Bold>goatboat is closed source.</Bold> It's on GitHub too, but private for now.
        </ListItem>
      </List>

      <H2>This site</H2>
      <Paragraph>
        <Repo name="jaygriff-v4" /> is the website you're on: every layout, component and style, and the pages that are
        written as code, like this one. It's built with Next.js and Tailwind, and hosted on Vercel. You can read it, copy
        from it or run with it. The{" "}
        <NextLink href="/license" className={styles.link}>
          license page
        </NextLink>{" "}
        says what you can do with the code and with the writing, in plain words.
      </Paragraph>

      <H2>goatboat</H2>
      <Paragraph>
        <NextLink href="/projects/goatboat" className={styles.link}>
          goatboat
        </NextLink>{" "}
        is where the content lives. It's my own content system, and it holds much of the writing here, along with the
        details of my projects and games. This site only reads from it, so that part isn't in the site's repository. If I open it up, I'll link it here.
      </Paragraph>

      <H2>Older versions of this site</H2>
      <Paragraph>
        These are open and still running. The{" "}
        <NextLink href="/history" className={styles.link}>
          history page
        </NextLink>{" "}
        goes through every version since 2018.
      </Paragraph>
      <List>
        <ListItem>
          <Repo name="jaygriff-v3">Version 3</Repo>, live at{" "}
          <a href="https://v3.jaygriff.com" className={styles.link}>
            v3.jaygriff.com
          </a>
        </ListItem>
        <ListItem>
          <Repo name="jaygriff-v2">Version 2</Repo>, live at{" "}
          <a href="https://v2.jaygriff.com" className={styles.link}>
            v2.jaygriff.com
          </a>
        </ListItem>
        <ListItem>
          <Repo name="jaygriff-v1">Version 1</Repo>, live at{" "}
          <a href="https://v1.jaygriff.com" className={styles.link}>
            v1.jaygriff.com
          </a>
        </ListItem>
      </List>

      <H2>Other things I've made</H2>
      <Paragraph>
        The rest of my public code is on{" "}
        <a href={GITHUB} className={styles.link}>
          my GitHub
        </a>
        . If you want to use something that has no license file,{" "}
        <NextLink href="/contact" className={styles.link}>
          ask me
        </NextLink>
        . For what I'm working on now, see{" "}
        <NextLink href="/projects" className={styles.link}>
          my projects
        </NextLink>
        .
      </Paragraph>
    </PageLayout>
  );
}
