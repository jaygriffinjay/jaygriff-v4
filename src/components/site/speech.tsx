import Image from "next/image";
import { Paragraph } from "@/components/typography";
import { PORTRAIT } from "@/lib/site-images";
import styles from "./speech.module.css";

/** My own words in a speech bubble, coming from my face. A blank line in them starts a new paragraph. */
export function Speech({ children }: { children: string }) {
  return (
    <div className={styles.speech}>
      {/* asked for at the size it's drawn, as shrinking a bigger file in the browser smears its dots */}
      <Image src={PORTRAIT} alt="Jay" width={56} height={56} className={styles.face} />
      <div className={styles.bubble}>
        {children
          .trim()
          .split(/\n\s*\n/)
          .map((paragraph, i) => (
            <Paragraph key={i}>{paragraph}</Paragraph>
          ))}
      </div>
    </div>
  );
}
