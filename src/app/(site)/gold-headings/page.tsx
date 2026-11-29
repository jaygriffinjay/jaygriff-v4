// goatboat: a3f55f5a-2f41-47d0-9614-579fa83aa061
import Link from "next/link";
import { MarkdownRenderer } from "@/components/markdown/MarkdownRenderer";
import { PageBody } from "@/components/layout/PageBody";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { CapsLabel, H3, InlineCode, Lead, Paragraph, Title } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import styles from "./page.module.css";

const options = [
  { name: "Current", value: "#d6d6dc", className: styles.current },
  { name: "Champagne", value: "oklch(0.88 0.06 90)", className: styles.champagne },
  { name: "Antique", value: "oklch(0.8 0.09 85)", className: styles.antique },
  { name: "Honey", value: "oklch(0.79 0.11 78)", className: styles.honey },
  { name: "Brass", value: "oklch(0.72 0.09 82)", className: styles.brass },
  { name: "Old gold", value: "oklch(0.76 0.1 92)", className: styles.oldGold },
];

// Tilde fences so the sample's code block doesn't clash with the template string
const sample = `
## Why the notes live in a rail

Most of what I write down starts as a **scrap of a thought** on the way to something else. A rail down the side of the page keeps those scraps close to the page they came from, so I can read the article and the note together and *never lose my place*.

### What goes in a note

A note is short on purpose. If it needs more than a screen, it has probably turned into a page of its own, and I move it there and link back.

- One idea per note, titled so I can find it again in six months
- A link to the code or the page it came from
- A line on what I would do differently next time

#### A small example

Every note is a row with a path, a title and a body, and the rail only needs the first two to draw itself:

~~~ts
const notes = await getNotes("/projects/jaygriff-v4");
const rail = notes.map(({ title, path }) => ({ label: title, href: path }));
~~~

##### Things I tried first

I tried a floating drawer, then tabs along the top. Both hid the notes until you asked for them, which meant I forgot they were there. The rail won because it is **always visible** and costs nothing when you ignore it. See the [notes index](/notes) for the current list, or open \`routes-as-data\` for how pages find their notes.

###### The fine print

Notes are read-only on the site. Changes go through goatboat as proposals, and nothing here writes to the database.

> A note you can't find is just a thought you had once.

## Tools I reach for

| Tool | Used for | Status |
| --- | --- | --- |
| Next.js | Pages, routing, server rendering | Daily |
| Tailwind | Styling through CSS modules | Daily |
| Cloudflare R2 | Images and artifacts | Weekly |

### Still on the list

1. Finish the home feed
2. Give every page a short description
3. Move the old artifacts into the new notes
`;

/** Heading colour trials: the same article under the current gray and a few golds, on the page background like a real section of the site. */
export default function GoldHeadingsPage() {
  return (
    <PageLayout>
      <PageHeader intro="The current heading gray and five golds, each shown as a full page section: a title, intro, markdown with every heading level, a card and some controls." />

      {options.map((option) => (
        <section key={option.name} className={styles.option}>
          <div className={styles.label}>
            <CapsLabel>{option.name}</CapsLabel>
            <span className={styles.value}>{option.value}</span>
          </div>

          <PageBody className={cn(styles.sample, option.className)}>
            <Title>Building the notes rail</Title>
            <Lead>How the side column that holds my notes came together, and the things I tried first.</Lead>

            <MarkdownRenderer source={sample} />

            <Card>
              <CardContent>
                <H3>A card with its own heading</H3>
                <Paragraph>
                  Cards sit a step above the page, so the gold has to hold up on the lighter surface too. Read the{" "}
                  <Link href="/notes">full notes</Link> or run <InlineCode>npm run dev</InlineCode> to see it locally.
                </Paragraph>
                <div className={styles.actions}>
                  <Button>Read the note</Button>
                  <Button variant="outline">All notes</Button>
                  <Badge>Draft</Badge>
                  <Badge variant="secondary">Tests</Badge>
                </div>
              </CardContent>
            </Card>
          </PageBody>
        </section>
      ))}
    </PageLayout>
  );
}
