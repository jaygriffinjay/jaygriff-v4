import Image from "next/image";
import NextLink from "next/link";
import { Artifact } from "@/components/site/artifact";
import { H3, List, ListItem, Paragraph, Text } from "@/components/typography";
import { htmlFile, leadPicture, type ContentItem } from "@/lib/goatboat";
import styles from "./parts.module.css";

// What an entry is made of. It opens by naming the thing, linked right there, and my words carry on along the same line;
// anything big, pictures or games, comes under them

/** The thing an entry is about: its name, where it is, and where I came across it, if that's somewhere else */
export type Thing = { title: string; href: string; from?: { name: string; href: string } };

/** What I said about it, opening with the thing itself when there is one. A blank line starts a new paragraph */
export function Words({ thing, children }: { thing?: Thing; children: string }) {
  return (
    <div className={styles.words}>
      {children.split(/\n\s*\n/).map((paragraph, index) => (
        <Paragraph key={paragraph} className={styles.paragraph}>
          {thing && index === 0 && (
            <>
              <NextLink href={thing.href} className={styles.thing}>
                {thing.title}
              </NextLink>
              {thing.from ? (
                <>
                  {" "}
                  <Text className={styles.from}>
                    (
                    <NextLink href={thing.from.href} className={styles.fromLink}>
                      {thing.from.name}
                    </NextLink>
                    )
                  </Text>{" "}
                </>
              ) : (
                // a title that ends in a mark of its own needs no full stop
                <>{/[.?!]$/.test(thing.title) ? " " : ". "}</>
              )}
            </>
          )}
          {paragraph}
        </Paragraph>
      ))}
    </div>
  );
}

/** A piece of my own writing: its title, big for an article */
export function Heading({ children, href, big }: { children: string; href?: string; big?: boolean }) {
  return (
    <H3 className={styles.heading} data-big={big || undefined}>
      {href ? (
        <NextLink href={href} className={styles.headingLink}>
          {children}
        </NextLink>
      ) : (
        children
      )}
    </H3>
  );
}

/** Someone else's words, and whose */
export function Quoted({ children, by, from, href }: { children: string; by: string; from: string; href: string }) {
  return (
    <figure className={styles.quoted}>
      <blockquote className={styles.quote}>{children}</blockquote>
      <figcaption className={styles.where}>
        {by},{" "}
        <NextLink href={href} className={styles.source}>
          {from}
        </NextLink>
      </figcaption>
    </figure>
  );
}

/** What changed in a release */
export function Changes({ items }: { items: string[] }) {
  return (
    <List className={styles.changes}>
      {items.map((item) => (
        <ListItem key={item}>{item}</ListItem>
      ))}
    </List>
  );
}

/** Games as their pictures, each playing fullscreen */
export function Games({ items }: { items: ContentItem[] }) {
  return (
    <ul className={styles.games}>
      {items.map((item) => {
        const picture = leadPicture(item.assets);
        const html = htmlFile(item.assets);
        if (!picture || !html) return null;
        return (
          <li key={item.id} className={styles.game}>
            <Artifact
              src={html.url}
              title={item.title}
              description={item.description}
              href={item.path}
              poster={
                <span className={styles.poster}>
                  <Image src={picture.url} alt="" width={1280} height={720} sizes="14rem" className={styles.shot} />
                  <Text className={styles.gameName}>{item.title}</Text>
                </span>
              }
            />
          </li>
        );
      })}
    </ul>
  );
}
