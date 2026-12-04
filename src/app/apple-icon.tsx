import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon: the favicon mark (app/icon.svg) at 180px, as a PNG for iOS. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#160D12" }}>
        <div
          style={{
            width: 140, height: 140, borderRadius: 9999, border: "3px solid rgba(233,216,200,0.55)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#C18B72", fontSize: 84, fontFamily: "serif", lineHeight: 1,
          }}
        >
          E
        </div>
      </div>
    ),
    size,
  );
}
