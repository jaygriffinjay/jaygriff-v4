// goatboat: df232343-e051-4b19-b0c8-437a485eae2b
import Image from "next/image";
import { ChevronRightIcon, InfoIcon, PlusIcon } from "lucide-react";
import { Paragraph } from "@/components/typography";
import { BIO } from "@/components/site/home-profile";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { PORTRAIT } from "@/lib/site-images";
import styles from "./page.module.css";

type Option = { name: string; note: string; badge?: React.ReactNode; caption?: boolean };

/** The ways to show the homepage portrait opens something, from the ring it has now */
const options: Option[] = [
  { name: "Now: the ring", note: "A faint blue ring with a gap, brighter on hover. Nothing on a phone but the ring." },
  {
    name: "Info badge",
    note: "A small blue circle with an i on the portrait's lower right, as a profile picture you can tap often has.",
    badge: <InfoIcon />,
  },
  {
    name: "Plus badge",
    note: "The same circle with a plus: reads as more to see, rather than information.",
    badge: <PlusIcon />,
  },
  {
    name: "About me caption",
    note: "Words under the portrait (beside it on a phone): About me, in the link blue, with a chevron. The plainest, and it names what opens.",
    caption: true,
  },
];

/** The portrait as a button, with an option's cue on it */
function Portrait({ badge, caption }: Option) {
  return (
    <span className={styles.portraitGroup}>
      <span className={styles.photoButton}>
        <Image src={PORTRAIT} alt="" width={160} height={160} quality={100} sizes="5rem" className={styles.photo} />
        {badge && <span className={styles.badge}>{badge}</span>}
      </span>
      {caption && (
        <span className={styles.caption}>
          About me
          <ChevronRightIcon aria-hidden="true" />
        </span>
      )}
    </span>
  );
}

/** Portrait affordance: a test page of ways to show the homepage portrait opens the bio card. */
export default function PortraitAffordancePage() {
  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        The homepage portrait opens the bio card, but little says so. Each option is shown as the bio appears beside
        the feed, in its glass card, and above the feed on a phone, in a row. These are pictures, not buttons.
      </Paragraph>
      {options.map((option) => (
        <section key={option.name} className={styles.option}>
          <span className={styles.optionName}>{option.name}</span>
          <Paragraph className={styles.note}>{option.note}</Paragraph>
          <div className={styles.layouts}>
            <div className={styles.aside}>
              <Portrait {...option} />
              <span className={styles.tagline}>{BIO}</span>
            </div>
            <div className={styles.row}>
              <Portrait {...option} />
              <span className={styles.tagline}>{BIO}</span>
            </div>
          </div>
        </section>
      ))}
    </PageLayout>
  );
}
