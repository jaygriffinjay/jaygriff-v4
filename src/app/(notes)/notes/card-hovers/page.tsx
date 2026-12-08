// goatboat: d515a6ab-574c-455d-af1e-e3d9ba12cfa9
import { H2, Muted, Paragraph } from "@/components/typography";
import { NoteCards } from "@/components/site/note-cards";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import styles from "./page.module.css";

/** Sample cards: the site's own test notes, so each card links somewhere real */
const pages = [
  {
    path: "/notes/spotlight-hovers",
    title: "Spotlight hovers",
    description: "Hover styles where a light follows the cursor, for chips, the byline's invisible chips and links.",
    publishedAt: "2026-12-07T12:00:00Z",
  },
  {
    path: "/notes/header-controls",
    title: "Header controls",
    description: "Page header designs where the controls are chips and the byline's metadata is bare, with a short rule between its parts.",
    publishedAt: "2026-12-05T12:00:00Z",
  },
  {
    path: "/notes/outline-smoothing",
    title: "Outline smoothing",
    description: "Borders, outlines and inset rings compared round rounded corners.",
    publishedAt: "2026-11-20T12:00:00Z",
  },
  {
    path: "/notes/truncation-cues",
    title: "Truncation cues",
    description: "Ways to show that a card's summary has been cut short.",
    publishedAt: "2026-11-02T12:00:00Z",
  },
];

/** Today's bright ring, then the separator blue (25% of the primary) and stronger */
const strengths = [
  { name: "Full blue", note: "The old hover: the full primary blue.", className: styles.current },
  { name: "25%", note: "The separators' blue, as the chips' hover.", className: styles.sep25 },
  { name: "30%", note: "A little stronger.", className: styles.sep30 },
  { name: "40%", note: "Stronger.", className: styles.sep40 },
  { name: "50%", note: "Half the primary blue. The cards' hover now.", className: styles.sep50 },
  { name: "60%", note: "The strength of a selected chip.", className: styles.sep60 },
];

/** Card hover rings at different strengths of the blue: a test page. */
export default function CardHoversPage() {
  return (
    <PageLayout hideRelated hideToc>
      <PageHeader meta={false} intro="The note cards' hover ring at different strengths of the blue, beside today's." />
      <Paragraph>
        Hover each card. Only the ring changes on hover; the cards are the site's own (note-cards.tsx), with the ring's
        colour set for each row.
      </Paragraph>
      <section className={styles.group}>
        <H2>Hover ring strength</H2>
        {strengths.map((s) => (
          <div key={s.name} className={styles.option}>
            <p className={styles.optionName}>{s.name}</p>
            <Muted>{s.note}</Muted>
            <div className={s.className}>
              <NoteCards pages={pages} columns={4} />
            </div>
          </div>
        ))}
      </section>
    </PageLayout>
  );
}
