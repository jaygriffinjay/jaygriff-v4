import { CodeBlock } from "@/components/code-block/CodeBlock";
import { Figure } from "@/components/site/figure";

export default function RequestAndResponse() {
  return (
    <Figure title="Request and response">
      <CodeBlock code="GET /api/pages/notes/fence-options" language="http" />
      <CodeBlock code={'{ "title": "Fence options" }'} language="json" />
    </Figure>
  );
}
