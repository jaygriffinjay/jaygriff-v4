import { Blockquote, Italic, Paragraph } from "@/components/typography";

export default function Quote() {
  return (
    <Blockquote>
      <Paragraph>Make it work, make it right, make it fast.</Paragraph>
      <Paragraph>
        <Italic>Kent Beck</Italic>
      </Paragraph>
    </Blockquote>
  );
}
