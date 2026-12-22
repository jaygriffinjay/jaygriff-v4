// goatboat: 327503d7-04e3-43b8-96c0-6c62d2162792
import NextLink from "next/link";
import { renderSVG } from "uqr";
import { Paragraph, Title } from "@/components/typography";
import { DotIcon, type DotIconName } from "@/components/site/dot-icon";
import { PageLayout } from "@/components/site/page-layout";
import { ParticleImage } from "@/components/site/particle-image";
import { ParticleTitle } from "@/components/site/particle-title";
import { DialogTitle } from "@/components/ui/dialog";
import { NAME_DOTS } from "@/lib/name-dots";
import { PORTRAIT_DOTS } from "@/lib/portrait-dots";
import { QrButton } from "./qr-button";
import styles from "./page.module.css";

const SITE = "https://jaygriff.com";

/** `kind` heads the QR card; `qr` is the whole address, shown in the row and the card and held in the code, so it's absolute even where the row's own link isn't. */
const links: { href: string; label: string; kind: string; icon: DotIconName; qr: string }[] = [
  { href: "/", label: "jaygriff.com", kind: "My Website", icon: "globe", qr: SITE },
  { href: "mailto:jay@jaygriff.com", label: "Email", kind: "My Email", icon: "mail", qr: "mailto:jay@jaygriff.com" },
  { href: "/resume", label: "Resume", kind: "My Resume", icon: "resume", qr: `${SITE}/resume` },
  { href: "https://github.com/jaygriffinjay", label: "GitHub", kind: "My GitHub", icon: "github", qr: "https://github.com/jaygriffinjay" },
  { href: "https://linkedin.com/in/jaygriffinjay", label: "LinkedIn", kind: "My LinkedIn", icon: "linkedin", qr: "https://linkedin.com/in/jaygriffinjay" },
];

// Black on white whatever the theme, with a quiet zone, so every camera reads it
const qrImage = (text: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(renderSVG(text, { ecc: "M", border: 2, blackColor: "#000", whiteColor: "#fff" }))}`;

/** Where to reach me: email, resume and profiles, each a big tappable row, drawn as a dot matrix display like the bio card (BioPanel). */
export default function ContactPage() {
  return (
    <PageLayout hideRelated hideToc>
      <div className={styles.sheet}>
        <div className={styles.top}>
          <ParticleImage dots={PORTRAIT_DOTS} width={192} style={{ round: true, gap: 3 }} label="Jay Griffin" />
          <Title className={styles.name}>
            <span className={styles.srOnly}>Jay Griffin</span>
            <ParticleTitle text="Jay Griffin" grid={NAME_DOTS} />
          </Title>
          <Paragraph className={styles.subtitle}>Contact</Paragraph>
        </div>

        <nav className={styles.links} aria-label="Contact links">
          {links.map(({ href, label, kind, icon, qr }) => {
            const external = href.startsWith("http");
            // the address's https:// or mailto:, which a narrow sheet leaves out
            const scheme = qr.match(/^(https:\/\/|mailto:)/)?.[0] ?? "";
            // the rest, in two around its last slash, where it goes on to a second line if it has to
            const address = qr.slice(scheme.length);
            const split = address.lastIndexOf("/") + 1;
            const content = (
              <>
                <span className={styles.iconSlot}>
                  <DotIcon name={icon} />
                </span>
                <span className={styles.words}>
                  <span className={styles.label}>{label}</span>
                  <span className={styles.address}>
                    <span className={styles.scheme}>{scheme}</span>
                    {address.slice(0, split)}
                    <wbr />
                    {address.slice(split)}
                  </span>
                </span>
                <DotIcon name="arrowUpRight" className={styles.arrow} />
              </>
            );
            return (
              <div key={href} className={styles.item}>
                {external ? (
                  <a href={href} target="_blank" rel="noopener noreferrer" className={styles.row}>
                    {content}
                  </a>
                ) : (
                  <NextLink href={href} className={styles.row}>
                    {content}
                  </NextLink>
                )}
                <QrButton label={label}>
                  <div className={styles.cardName}>
                    <span className={styles.srOnly}>Jay Griffin</span>
                    <ParticleTitle text="Jay Griffin" grid={NAME_DOTS} />
                  </div>
                  <div className={styles.cardHeading}>
                    <DotIcon name={icon} className={styles.cardIcon} />
                    <div className={styles.cardWords}>
                      <DialogTitle className={styles.cardKind}>{kind}</DialogTitle>
                      <p className={styles.cardAddress}>
                        {scheme}
                        {address.slice(0, split)}
                        <wbr />
                        {address.slice(split)}
                      </p>
                    </div>
                  </div>
                  {/* a generated SVG data URI, so the optimiser has nothing to do */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={qrImage(qr)} alt={`QR code for ${label}`} className={styles.cardCode} />
                </QrButton>
              </div>
            );
          })}
        </nav>
      </div>
    </PageLayout>
  );
}
