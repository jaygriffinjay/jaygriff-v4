import Link from "next/link";
import { Bold, InlineCode, Italic, Paragraph, Strikethrough } from "@/components/typography";
import styles from "./inline.module.css";

export default function Inline() {
  return (
    <Paragraph>
      A paragraph with <Bold>bold</Bold>, <Italic>italic</Italic>, <Strikethrough>struck</Strikethrough>,{" "}
      <InlineCode>code</InlineCode> and a{" "}
      <Link href="/notes" className={styles.link}>
        link
      </Link>
      .
    </Paragraph>
  );
}
