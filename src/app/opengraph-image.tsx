import { ImageResponse } from "next/og";
import { profile } from "@/data/portfolio";

export const alt = "Muhammad Febrian — Software Engineer, Jakarta, Indonesia";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: "62px 76px", background: "#0c0c0c", color: "#f2f1eb" }}>
      <div style={{ width: "100%", height: 1, background: "#555" }} />
      <div style={{ display: "flex", flexDirection: "column", fontSize: 105, fontWeight: 800, letterSpacing: -7, lineHeight: 0.94 }}>
        <span>{profile.givenName.toUpperCase()}</span>
        <div style={{ display: "flex" }}>{profile.familyName.toUpperCase()}<span style={{ color: "#d4ff3f" }}>.</span></div>
      </div>
      <div style={{ display: "flex", color: "#d4ff3f", fontSize: 25 }}>{profile.role} · {profile.location}</div>
    </div>,
    size,
  );
}
