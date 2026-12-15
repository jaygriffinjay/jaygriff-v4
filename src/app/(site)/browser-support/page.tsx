// goatboat: b4162de8-89b3-4fa3-8e21-2e29e50db5d5
import Image from "next/image";
import { CheckIcon, MinusIcon, MonitorIcon, SmartphoneIcon, XIcon } from "lucide-react";
import { H2, InlineCode, Paragraph } from "@/components/typography";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { BROWSERS, DEVICES, EXTRAS, FEATURES, FLOOR, isAfter, type Browser, type Verdict } from "./support";
import styles from "./page.module.css";

const VERDICT: Record<Verdict, { label: string; icon: React.ReactNode }> = {
  yes: { label: "Works", icon: <CheckIcon /> },
  mostly: { label: "Partly", icon: <MinusIcon /> },
  no: { label: "No", icon: <XIcon /> },
};

/** A browser's logos, overlapping a little when there are two */
function Logos({ browser, size }: { browser: Browser; size: number }) {
  return (
    <span className={styles.logos}>
      {browser.logos.map((logo) => (
        <Image key={logo.src} src={logo.src} alt={logo.alt} width={size} height={size} className={styles.logo} />
      ))}
    </span>
  );
}

/** One browser on the board: its logo, the version it works from, and when that came out */
function BrowserTile({ browser }: { browser: Browser }) {
  return (
    <li className={styles.tile}>
      <Logos browser={browser} size={52} />
      <span className={styles.tileName}>{browser.name}</span>
      <span className={styles.version}>
        {browser.from}
        <span className={styles.plus}>+</span>
      </span>
      <span className={styles.released}>since {browser.released}</span>
    </li>
  );
}

/** A yes, partly or no badge: a coloured disc with its icon, and the word for screen readers */
function VerdictBadge({ verdict }: { verdict: Verdict }) {
  return (
    <span className={styles.verdict} data-verdict={verdict}>
      {VERDICT[verdict].icon}
      <span className={styles.verdictLabel}>{VERDICT[verdict].label}</span>
    </span>
  );
}

/** Browser support: which browsers and devices the site works in, what sets the line, and what older ones skip. */
export default function BrowserSupportPage() {
  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        Worked out from the site's code. It's built on Next.js 16 and Tailwind CSS 4, which need browsers from early
        2023 on. Any browser that keeps itself up to date is far past that.
      </Paragraph>

      {/* the board: each browser and the first version that works */}
      <section className={styles.board} aria-label="Browsers the site works in">
        <h2 className={styles.boardTitle}>Works in</h2>
        <ul className={styles.tiles}>
          {BROWSERS.map((browser) => (
            <BrowserTile key={browser.id} browser={browser} />
          ))}
        </ul>
        <p className={styles.boardNote}>
          As of December 2026. More on{" "}
          <a href="https://caniuse.com" className={styles.link}>
            caniuse
          </a>
          .
        </p>
      </section>

      <ul className={styles.alsoList}>
        {BROWSERS.map((browser) => (
          <li key={browser.id} className={styles.also}>
            <Logos browser={browser} size={18} />
            {browser.also}
          </li>
        ))}
      </ul>

      <H2>Devices</H2>
      <Paragraph>
        On an iPhone or iPad, Safari's version is the iOS version, so an iPhone works if it can run iOS 16.4.
      </Paragraph>
      <ul className={styles.devices}>
        {DEVICES.map((device) => (
          <li key={device.name} className={styles.device}>
            <span className={styles.deviceIcon}>{device.kind === "phone" ? <SmartphoneIcon /> : <MonitorIcon />}</span>
            <span className={styles.deviceText}>
              <span className={styles.deviceName}>{device.name}</span>
              <span className={styles.deviceWhy}>{device.why}</span>
            </span>
            <VerdictBadge verdict={device.verdict} />
          </li>
        ))}
      </ul>

      <H2>What sets the line</H2>
      <Paragraph>
        Next.js 16 builds the site for Chrome and Edge 111, Firefox 111 and Safari 16.4. Tailwind CSS 4 needs Chrome
        111, Safari 16.4 and Firefox 128, because it relies on newer CSS such as <InlineCode>@property</InlineCode>.
        Below is every newer CSS feature the site depends on, and the first version of each browser that has it.
        Versions in blue are within the line; one in amber is above it.
      </Paragraph>
      <Table className={styles.matrix}>
        <TableHeader>
          <TableRow>
            <TableHead>Feature</TableHead>
            {BROWSERS.map((browser) => (
              <TableHead key={browser.id} className={styles.matrixHead}>
                <Logos browser={browser} size={20} />
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {FEATURES.map((feature) => (
            <TableRow key={feature.name}>
              <TableCell className={styles.featureCell}>
                <span className={styles.featureName}>{feature.name}</span>
                <span className={styles.featurePurpose}>{feature.purpose}</span>
                {feature.without && <span className={styles.featureWithout}>Without it: {feature.without}</span>}
              </TableCell>
              {BROWSERS.map((browser) => {
                const version = feature.versions[browser.id];
                return (
                  <TableCell key={browser.id} className={styles.versionCell}>
                    <span className={styles.chip} data-above={isAfter(version, FLOOR[browser.id]) || undefined}>
                      {version}
                    </span>
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <H2>Extras older browsers skip</H2>
      <Paragraph>
        Some features only add polish. A browser without them shows the page without it, and nothing breaks.
      </Paragraph>
      <ul className={styles.extras}>
        {EXTRAS.map((extra) => (
          <li key={extra.name} className={styles.extra}>
            <span className={styles.extraName}>{extra.name}</span>
            <span className={styles.extraAdds}>{extra.adds}</span>
            <span className={styles.extraWithout}>Without it: {extra.without}</span>
          </li>
        ))}
      </ul>

      <H2>Below the line</H2>
      <Paragraph>
        Not tested. Tailwind includes fallbacks for some newer colour features, so some things degrade gently. Others,
        like shadows, rings, gradients and transforms, won't appear at all. Expect anything from slightly rough to broken
        in places: text should stay readable, but layouts may not hold.
      </Paragraph>

      <H2>How this was worked out</H2>
      <Paragraph>
        From the site's code: every CSS feature it uses, checked against the support data MDN and caniuse publish for
        each browser, not by testing old devices. The approach follows Josh Comeau's{" "}
        <a href="https://www.joshwcomeau.com/css/browser-support/" className={styles.link}>
          framework for evaluating browser support
        </a>
        : for each feature, ask what the fallback looks like, who the audience is, and how much harm a broken fallback
        would do. For a personal site that's read rather than relied on, the line above is a fair trade. It needs
        another look when Next.js or Tailwind move their minimum, or when the site starts depending on a newer feature
        rather than using it as an extra.
      </Paragraph>
    </PageLayout>
  );
}
