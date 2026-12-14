// goatboat: 4682efaf-309d-473c-934a-56faad18e9ea
import { Paragraph } from "@/components/typography";
import { BIO, HOME_TITLE } from "@/components/site/home-profile";
import { PageHeader } from "@/components/site/page-header";
import { PageLayout } from "@/components/site/page-layout";
import { SearchPreviews } from "./search-previews";

/** How the homepage might look in search results and link previews, with a title and description to try out. */
export default function SearchPreviewsPage() {
  return (
    <PageLayout>
      <PageHeader />
      <Paragraph>
        Type a title and description and see them as a search result (desktop and phone) and as link previews in
        chat apps. These are mockups, not the real thing: search engines cut by pixel width and sometimes rewrite the
        snippet, so the counts and cut-offs are close guides, not promises.
      </Paragraph>
      <SearchPreviews
        url="https://jaygriff.com"
        initial={{ title: HOME_TITLE, description: BIO }}
        presets={[
          { name: "Now", title: HOME_TITLE, description: BIO },
          {
            name: "Under the hood",
            title: HOME_TITLE,
            description:
              "Hi, I'm Jay, a web developer. I document what I build, write about how the web works under the hood, and maybe even post some personal stuff.",
          },
          {
            name: "Keywords",
            title: HOME_TITLE,
            description:
              "Jay Griffin's notes, posts and projects on web development: what I build, how browsers and HTTP really work, and the occasional personal post.",
          },
        ]}
      />
    </PageLayout>
  );
}
