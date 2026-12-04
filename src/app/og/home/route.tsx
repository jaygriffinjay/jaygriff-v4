import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { BIO } from "@/components/site/home-profile";

// Built once at build time; it only changes when the code does
export const dynamic = "force-static";

/** The homepage's link-preview card, 1200×630: my photo, the site's name and my bio, on the site's navy. */
// ImageResponse only reads inline styles and can't see the theme's variables, so the colours are globals.css's, written out
export async function GET() {
  const photo = await readFile(join(process.cwd(), "public/images/me2.jpg"));
  const src = `data:image/jpeg;base64,${photo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 64,
          padding: "0 88px",
          background: "#1a1a24",
          color: "#d6d6dc",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse draws plain img elements */}
        <img src={src} width={300} height={300} alt="" style={{ borderRadius: 9999, border: "6px solid #58a6ff" }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 24, flex: 1 }}>
          <div style={{ fontSize: 68, fontWeight: 700, color: "#ffffff" }}>Jay Griffin's Website</div>
          <div style={{ fontSize: 30, lineHeight: 1.4, color: "#c0c0c8" }}>{BIO}</div>
          <div style={{ fontSize: 28, color: "#58a6ff" }}>jaygriff.com</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
