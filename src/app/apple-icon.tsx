import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#ffc629" }}>
      <svg width="130" height="130" viewBox="0 0 32 32">
        <path d="M9.2 3h13.6L29 11.4V25a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V11.4Z" fill="#1b1710" />
        <circle cx="16" cy="9.5" r="2.4" fill="#ffc629" />
        <path d="M9.5 17.5a6.5 6 0 0 0 13 0" fill="none" stroke="#ffc629" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
    </div>,
    size,
  );
}
