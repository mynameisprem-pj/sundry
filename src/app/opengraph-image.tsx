import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const packets = ["#d63c34", "#b8326a", "#6741d9", "#0b7285", "#1864ab", "#2b8a3e", "#a34700"];
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#ffc629", color: "#1b1710", paddingTop: 80 }}>
      <div style={{ display: "flex", flexDirection: "column", padding: "0 80px" }}>
        <div style={{ fontSize: 150, letterSpacing: -6 }}>sundry</div>
        <div style={{ fontSize: 48 }}>{site.tagline}</div>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 24, padding: "0 80px", borderBottom: "40px solid #1b1710" }}>
        {packets.map((background, index) => (
          <div key={background} style={{ width: 126, height: [150, 210, 120, 180, 140, 200, 160][index], background, borderRadius: "16px 16px 0 0" }} />
        ))}
      </div>
    </div>,
    size,
  );
}
