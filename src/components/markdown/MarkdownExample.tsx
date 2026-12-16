import { CodeBlock } from "@/components/code-block/CodeBlock";
import { PageBody } from "@/components/layout/PageBody";
import { CapsLabel } from "@/components/typography";
import { MarkdownRenderer } from "./MarkdownRenderer";
import styles from "./MarkdownExample.module.css";

/**
 * A markdown body as written, then as the site renders it: for test pages that show what the format does with a
 * piece of markdown or HTML. Its blocks are direct children of the page's PageBody, so they're spaced like the page.
 */
export function MarkdownExample({ source }: { source: string }) {
  return (
    <>
      <CapsLabel>Written</CapsLabel>
      <CodeBlock code={source.trim()} language="md" />
      <CapsLabel>Rendered</CapsLabel>
      {/* a PageBody of its own, so the output is spaced exactly as on a real page, where markdown renders straight into one */}
      <PageBody className={styles.rendered}>
        <MarkdownRenderer source={source} />
      </PageBody>
    </>
  );
}
