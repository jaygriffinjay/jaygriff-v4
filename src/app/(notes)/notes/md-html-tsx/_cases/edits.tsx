import { Paragraph } from "@/components/typography";

// No component for edits: del and ins are styled where they stand, by the site's text styles
export default function Edits() {
  return (
    <>
      <Paragraph>
        The cache lasts <del>a day</del> <ins>an hour</ins>.
      </Paragraph>
      <ins>
        <Paragraph>A paragraph added whole.</Paragraph>
      </ins>
    </>
  );
}
