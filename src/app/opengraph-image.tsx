import { ImageResponse } from "next/og";
import { SEO } from "@/content/copy";
import { SITE_NAME } from "@/lib/site";

export const alt = SEO.home.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social share card: the wordmark on the hero's burgundy atmosphere, the Home SEO title beneath. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end",
          padding: "72px 84px",
          background:
            "radial-gradient(60% 70% at 74% 46%, rgba(118,45,67,0.9) 0%, rgba(118,45,67,0) 64%), linear-gradient(118deg, #160D12 0%, #351522 60%, #762D43 100%)",
          color: "#E9D8C8",
        }}
      >
        <div
          style={{
            position: "absolute", right: 120, top: 110, width: 300, height: 300, borderRadius: 9999,
            border: "2px solid rgba(233,216,200,0.45)",
            background: "radial-gradient(circle at 36% 30%, rgba(246,238,231,0.85) 0 5%, rgba(246,238,231,0) 22%), radial-gradient(circle at 50% 52%, #C18B72 0 14%, rgba(193,139,114,0.4) 34%, rgba(53,21,34,0.9) 72%)",
            display: "flex",
          }}
        />
        <div style={{ fontSize: 132, fontFamily: "serif", letterSpacing: 4, lineHeight: 1 }}>{SITE_NAME}</div>
        <div style={{ marginTop: 28, fontSize: 34, color: "#C18B72" }}>{SEO.home.title.replace(/^Esprit \| /, "")}</div>
      </div>
    ),
    size,
  );
}
