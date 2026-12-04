// goatboat: 1b18a0c8-c204-43a1-8fa3-d03a24d4a4f2
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { H2, Paragraph } from "@/components/typography";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { listProjects } from "@/lib/goatboat";
import { isVisible } from "@/lib/page-meta";
import styles from "./page.module.css";

export default async function ProjectsTestPage() {
  const projects = (await listProjects()).filter(isVisible);

  return (
    <PageLayout>
      <PageHeader />
      <Paragraph className={styles.intro}>{projects.length} rows.</Paragraph>

      <ul className={styles.grid}>
        {projects.map((project) => (
          <li key={project.id} className={styles.card}>
            {project.thumbnail && (
              <Image
                src={project.thumbnail.url}
                alt={project.thumbnail.alt ?? ""}
                width={1200}
                height={630}
                sizes="(min-width: 56rem) 22rem, (min-width: 40rem) 45vw, calc(100vw - 2rem)"
                unoptimized={project.thumbnail.url.endsWith(".svg")}
                className={styles.thumbnail}
              />
            )}
            <div className={styles.cardBody}>
              <div className={styles.badges}>
                {project.stage && <Badge>{project.stage}</Badge>}
                <Badge variant="outline">{project.status}</Badge>
                {project.parent && <Badge variant="outline">in {project.parent}</Badge>}
              </div>
              <H2 className={styles.cardTitle}>{project.title}</H2>
              {project.tagline && <Paragraph className={styles.tagline}>{project.tagline}</Paragraph>}
              <div className={styles.links}>
                {project.appHref && <span className={styles.linkLabel}>{project.appHref}</span>}
                {project.repos?.map((repo) => (
                  <a key={repo} href={repo} className={styles.link}>
                    Repo
                  </a>
                ))}
                {project.demoUrl && (
                  <a href={project.demoUrl} className={styles.link}>
                    Demo
                  </a>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </PageLayout>
  );
}
