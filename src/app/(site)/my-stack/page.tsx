// goatboat: b00209fe-92a9-4881-8d51-57c8fee238b3
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { StatusKey } from "./StatusKey";
import { ToolSections } from "./ToolSections";
import { STATUS_ORDER } from "./tool-status";
import { SECTIONS, type Tool } from "./tools";
import styles from "./page.module.css";

const byStatus = (tools: Tool[]) =>
  [...tools].sort((a, b) => STATUS_ORDER[a.status ?? "active"] - STATUS_ORDER[b.status ?? "active"]);

export default function MyStackPage() {
  return (
    <PageLayout hideRelated hideToc>
      <PageHeader />

      <div className={styles.page}>
        <StatusKey />

        <ToolSections
          sections={SECTIONS.map((section) => ({ id: section.id, label: section.label, tools: byStatus(section.tools) }))}
        />
      </div>
    </PageLayout>
  );
}
