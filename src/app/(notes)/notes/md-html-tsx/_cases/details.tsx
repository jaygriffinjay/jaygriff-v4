import { Bold, Paragraph } from "@/components/typography";

// No component for details: the element is styled by the site's text styles
export default function Details() {
  return (
    <details>
      <summary>The long version</summary>
      <Paragraph>
        Inside, the text is <Bold>prose</Bold> like any other.
      </Paragraph>
    </details>
  );
}
