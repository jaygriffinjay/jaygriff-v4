// goatboat: 66244899-814c-4aab-9be6-e6b043b032ab
import { Callout } from "@/components/site/callout";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { H2, Paragraph } from "@/components/typography";
import { Designs } from "./designs";

/** A test page: a thicker × for closing the menu, next to the chevron that opens it. */
export default function CloseButtonDesignsPage() {
  return (
    <PageLayout>
      <PageHeader title="Close button designs" intro="A thicker × for closing the menu." />
      <Callout kind="note" title="TL;DR">
        <Paragraph>
          Four thicker versions of the × that closes the menu. The winner: Pointed, which is as thick as the chevron it
          replaces, with blunt points at its ends.
        </Paragraph>
      </Callout>
      <Paragraph>
        The × takes the place of the chevron that opens the menu, so the two should look like a pair. Each one here is in
        the menu's top bar at its real size: click it to switch between the × and the chevron. Under the bar they're
        side by side, four times bigger.
      </Paragraph>

      <H2>The designs</H2>
      <Designs />
    </PageLayout>
  );
}
