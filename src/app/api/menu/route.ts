import { menuData } from "@/lib/menu";

/** What the phone menu's sections show, asked for when the menu is first opened (menu-sections.tsx), so pages don't
 * carry it. Every visitor gets the same, so the CDN keeps it for five minutes, as goatboat's answers are kept. */
export async function GET() {
  try {
    return Response.json(await menuData(), {
      headers: { "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=3600" },
    });
  } catch (err) {
    console.error("menu data:", err);
    return Response.json({ error: "The menu's data can't be loaded" }, { status: 503 });
  }
}
