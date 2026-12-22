// goatboat: fb29872b-df86-4340-82d7-97b7ffcb6a4c
import NextLink from "next/link";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { ParticleImage } from "@/components/site/particle-image";
import { type Question } from "@/components/site/question-list";
import { getContentByPath } from "@/lib/goatboat";
import { isVisible } from "@/lib/page-meta";
import { PORTRAIT_DOTS } from "@/lib/portrait-dots";
import { Faq } from "./faq";
import styles from "./page.module.css";

/** My article about the site. The answer about the site links to it once it's published, and to the project until then */
const SITE_ARTICLE = "/about-this-site";

const questions = (siteArticle: boolean): Question[] => [
  {
    question: "Who are you?",
    answer: (
      <>
        I'm Jay, a software developer person. This is my website, and that's a picture of me up there at the top of the page. I do other things too - like running, hiking, reading, and writing. 
      </>
    ),
  },
  {
    question: "What kind of development do you do?",
    answer: (
      <>
        I mostly do full-stack web development with TypeScript. Much of what I make manifests itself as a website or something that powers websites. If you want to see what I've made, check out my{" "}
        <NextLink href="/projects" className={styles.link}>
          projects
        </NextLink>
        .
      </>
    ),
  },
  {
    question: "Why software development?",
    answer: (
      <>
        I have many motivations driving my work. But two stand out. The first is my obsession with the internet. I am fascinated by the power of the internet and internet platforms, and I enjoy the challenge of working on them. And then second is my passion for app development. Nothing would satisfy me more than creating something original that genuinely helps and delights people.
      </>
    ),
  },
  {
    question: "What do you use to make software?",
    answer: (
      <>
        Many of the tools I use to make software are listed in{" "}
        <NextLink href="/my-stack" className={styles.link}>
          my stack
        </NextLink>, along with what I've moved on from.
      </>
    ),
  },
  {
    question: "What are you focused on right now?",
    answer: (
      <>
        Currently I'm spending significant time on{" "}
        <NextLink href="/projects/jaygriff-v4" className={styles.link}>
          this website
        </NextLink>
        . It's one of my most important tools for developing software because it helps me organize and publish my work. Alongside it I'm building{" "}
        <NextLink href="/projects/goatboat" className={styles.link}>
          goatboat
        </NextLink>
        , the backend that powers all my sites. When I'm not working on those, I frequently build lots of little tools and experiments. My newest work often shows up first in{" "}
        <NextLink href="/notes" className={styles.link}>
          my notes
        </NextLink>
        .
      </>
    ),
  },
  {
    question: "What are you focused on long term?",
    answer: (
      <>
        I want to create thoughtful, useful paid apps end-to-end, from conception to production, and have them support my life and work. Once said business equilibrium is reached, I'd like to continue developing my ideas and contributing to projects I find meaningful.
      </>
    ),
  },
  {
    question: "What's your background?",
    answer: (
      <>
        I have a bachelor's degree in agricultural economics, a
        master's degree in accounting, and I worked in public tax
        accounting before transitioning to software development. I've also
        worked as a professional mover and driver.
      </>
    ),
  },
  {
    question: "Do you freelance?",
    answer: (
      <>
        Currently no. I'm looking for a full-time role, and I'm also
        interested in selling my own software products. I want to focus on those
        things right now, but maybe in the future. If you have a role in mind,
        my email and resume are on the{" "}
        <NextLink href="/contact" className={styles.link}>
          contact page
        </NextLink>
        .
      </>
    ),
  },
  {
    question: "How do I get in touch?",
    answer: (
      <>
        Email is best. It's on the{" "}
        <NextLink href="/contact" className={styles.link}>
          contact page
        </NextLink>
        , next to my resume, GitHub and LinkedIn.
      </>
    ),
  },
  {
    question: "Will AI replace you?",
    answer: (
      <>
        I don't think AI will replace me. I think it has replaced some
        types of work though. AI is just like any other innovation: it has
        changed how we do things, made some things obsolete, and created new
        opportunities.
      </>
    ),
  },
  {
    question: "What are you excited to build next?",
    answer: (
      <>
        AI-adjacent apps. They can solve problems in ways we couldn't achieve
        even a few years ago. Many entire new categories of software are emerging. This is keeping me busy because it takes plenty of real work to build all this. Even with AI assistance, building good software still requires careful thought and effort.
      </>
    ),
  },
  {
    question: "What would you build with unlimited time?",
    answer: (
      <>
        With unlimited time I think I'd get bored of regular work and build
        tools for science. Either biology or space. So trying to get to the
        bottom of life or the universe.
      </>
    ),
  },
  {
    question: "What is this site?",
    answer: (
      <>
        A website that serves as both my workspace and publishing
        platform. I've always wanted my own corner of the internet where I have control over my data and I can do whatever I want. To learn more about the site itself, see{" "}
        {siteArticle ? (
          <NextLink href={SITE_ARTICLE} className={styles.link}>
            about this site
          </NextLink>
        ) : (
          <>
            the{" "}
            <NextLink href="/projects/jaygriff-v4" className={styles.link}>
              meta project page
            </NextLink>
          </>
        )}
        .
      </>
    ),
  },
  {
    question: "Why should anyone care?",
    answer: <>{"¯\\_(ツ)_/¯"}</>,
  },
];

export default async function AboutPage() {
  const article = await getContentByPath(SITE_ARTICLE);
  const siteArticle = Boolean(article && "item" in article && isVisible(article.item));

  return (
    <PageLayout hideRelated hideToc>
      <div className={styles.top}>
        {/* my portrait in live dots, as on the home page: the picture of them (PORTRAIT) is for small sizes */}
        <ParticleImage dots={PORTRAIT_DOTS} width={192} style={{ round: true, gap: 3 }} label="Jay Griffin" />
        <PageHeader title="Hi, I'm Jay" className={styles.header} titleClassName={styles.title} showIntro={false} separator={false} />
      </div>

      <Faq heading="About me" items={questions(siteArticle)} />
    </PageLayout>
  );
}
