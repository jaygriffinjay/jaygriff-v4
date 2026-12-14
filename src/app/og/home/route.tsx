import { BIO, HOME_TITLE } from "@/components/site/home-profile";
import { homeCard } from "./card";

// Built once at build time; it only changes when the code does
export const dynamic = "force-static";

/** The homepage's link-preview card, with its own title and my bio (card.tsx draws it) */
export async function GET() {
  return homeCard({ title: HOME_TITLE, description: BIO });
}
