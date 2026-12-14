import { ImageResponse } from "next/og";
import { PORTRAIT } from "@/lib/site-images";

/**
 * The homepage's link-preview card, 1200×630: my photo, a title and a line of text, on the site's navy. /og/home draws
 * it with the homepage's own title and bio; the search previews test page draws it with whatever's being tried.
 */
// ImageResponse only reads inline styles and can't see the theme's variables, so the colours are globals.css's, written out
export function homeCard({ title, description }: { title: string; description: string }) {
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
        <img src={PORTRAIT} width={300} height={300} alt="" style={{ borderRadius: 9999, border: "6px solid #58a6ff" }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 24, flex: 1 }}>
          {/* sized so "Jay Griffin – Web Developer" fits the 660px beside the photo on one line (52 still wraps) */}
          <div style={{ fontSize: 48, fontWeight: 700, color: "#ffffff" }}>{title}</div>
          <div style={{ fontSize: 30, lineHeight: 1.4, color: "#c0c0c8" }}>{description}</div>
          <div style={{ fontSize: 28, color: "#58a6ff" }}>jaygriff.com</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
