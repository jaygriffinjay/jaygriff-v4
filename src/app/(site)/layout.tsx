import { SiteChrome } from "@/components/site/site-chrome";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteChrome backdrop>{children}</SiteChrome>;
}
