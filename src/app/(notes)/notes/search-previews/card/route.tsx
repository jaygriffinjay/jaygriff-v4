import type { NextRequest } from "next/server";
import { homeCard } from "@/app/og/home/card";

/** The homepage's share card drawn with a title and description to try (?title=…&description=…), for the search
 * previews test page. Each is cut to a length a card could hold. */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  return homeCard({
    title: (params.get("title") ?? "").slice(0, 120),
    description: (params.get("description") ?? "").slice(0, 300),
  });
}
