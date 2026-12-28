// goatboat: 28bc7ae3-fe0e-4af8-804d-c105bbea568e
import { Fragment } from "react";
import NextLink from "next/link";
import { Bold, H2, H3, List, ListItem, Paragraph, Text, Title } from "@/components/typography";
import { DotIcon } from "@/components/site/dot-icon";
import { PageLayout } from "@/components/site/page-layout";
import { CONTACT, EDUCATION, EXPERIENCE, NAME, PDF, PROJECTS, SKILLS, SUMMARY } from "./resume-data";
import styles from "./page.module.css";

/**
 * The resume, on a sheet of letter paper. Printed, or saved as a PDF, the page is that sheet alone, so the file behind
 * the download button (resume-data.ts says how it's made) is the page itself.
 */
export default function ResumePage() {
  return (
    <PageLayout hideRelated hideToc>
      <div className={styles.desk}>
        <a href={PDF.href} download={PDF.name} className={styles.download}>
          <DotIcon name="download" />
          Download PDF
        </a>

        <div className={styles.sheet}>
          <article className={styles.paper}>
            <Title className={styles.name}>{NAME}</Title>
            <div className={styles.contact}>
              {CONTACT.map(({ label, href }, index) => (
                <Fragment key={href}>
                  {index > 0 && <Text aria-hidden>•</Text>}
                  <NextLink href={href} className={styles.contactLink}>
                    {label}
                  </NextLink>
                </Fragment>
              ))}
            </div>
            <Paragraph className={styles.summary}>{SUMMARY}</Paragraph>

            <section>
              <SectionTitle title="Projects" link="jaygriff.com/projects" />
              {PROJECTS.map(({ name, tagline, bullets }) => (
                <Entry key={name} title={name} detail={tagline} bullets={bullets} />
              ))}
            </section>

            <section>
              <SectionTitle title="Core Skills" link="jaygriff.com/my-stack" />
              <div className={styles.skills}>
                {SKILLS.map(({ label, items }) => (
                  <Text key={label} className={styles.skill}>
                    <Bold className={styles.skillLabel}>{label}:</Bold> {items.join(" · ")}
                  </Text>
                ))}
              </div>
            </section>

            <section>
              <SectionTitle title="Experience" />
              {EXPERIENCE.map(({ role, org, dates, bullets }) => (
                <Entry key={role} title={role} detail={org} dates={dates} bullets={bullets} />
              ))}
            </section>

            <section>
              <SectionTitle title="Education" />
              {EDUCATION.map(({ degree, school, dates, honor }) => (
                <Entry key={degree} title={degree} detail={school} dates={dates} bullets={honor ? [honor] : []} />
              ))}
            </section>
          </article>
        </div>
      </div>
    </PageLayout>
  );
}

/** A section's name, and where the site has more of it: the whole address, as the PDF's links have no site to be on */
function SectionTitle({ title, link }: { title: string; link?: string }) {
  return (
    <div className={styles.sectionHeader}>
      <H2 className={styles.sectionTitle}>{title}</H2>
      {link && (
        <NextLink href={`https://${link}`} className={styles.sectionLink}>
          {link}
        </NextLink>
      )}
    </div>
  );
}

/** A project, a job or a degree */
function Entry({
  title,
  detail,
  dates,
  bullets,
}: {
  title: string;
  detail: string;
  dates?: string;
  bullets: string[];
}) {
  return (
    <div className={styles.entry}>
      <div className={styles.entryHeader}>
        <H3 className={styles.entryTitle}>
          {title} — {detail}
        </H3>
        {dates && <Text className={styles.dates}>{dates}</Text>}
      </div>
      {bullets.length > 0 && (
        <List className={styles.bullets}>
          {bullets.map((bullet) => (
            <ListItem key={bullet}>{bullet}</ListItem>
          ))}
        </List>
      )}
    </div>
  );
}
