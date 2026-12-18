import Image from "next/image";
import NextLink from "next/link";
import { PlayIcon } from "lucide-react";
import type { Asset } from "@/lib/goatboat";
import { cn } from "@/lib/utils";
import { Artifact } from "./artifact";
import styles from "./artifact-embed.module.css";

/**
 * One of the site's artifacts in a page's body: a card with its picture and a play mark, its name and what it is under
 * them. Nothing of the artifact loads until the picture is pressed, which plays it fullscreen with its dock, as a game
 * on /games does, so a note with several stays light. The name goes to the artifact's own page.
 */
export function ArtifactEmbed({
  src,
  path,
  title,
  description,
  picture,
  className,
}: {
  /** Where its html file is hosted */
  src: string;
  /** Its page on the site */
  path: string;
  title: string;
  description: string | null;
  /** Its card picture, a screenshot */
  picture: Pick<Asset, "url" | "width" | "height">;
  className?: string;
}) {
  return (
    <div className={cn(styles.card, className)}>
      <Artifact
        src={src}
        title={title}
        description={description}
        href={path}
        poster={
          <div className={styles.poster}>
            {/* the name under it says what it is, so the picture says nothing to a screen reader */}
            <Image
              src={picture.url}
              alt=""
              width={picture.width ?? 1280}
              height={picture.height ?? 720}
              sizes="(min-width: 48rem) 42rem, 100vw"
              className={styles.picture}
            />
            <span className={styles.play} aria-hidden="true">
              <PlayIcon />
            </span>
          </div>
        }
      />
      <NextLink href={path} className={styles.text}>
        <span className={styles.title}>{title}</span>
        {description && <span className={styles.description}>{description}</span>}
      </NextLink>
    </div>
  );
}
