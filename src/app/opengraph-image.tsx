import { ImageResponse } from "next/og";
import { MARK_P, MARK_T1, MARK_T2, MARK_VIEWBOX } from "@/lib/mark";

/** Generated at build time (also required by the static GitHub Pages export). */
export const dynamic = "force-static";

export const alt = "TTP — Technology. Tailored. Progress.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#0B0D12",
          color: "#F5F7FA",
          fontFamily: "sans-serif",
        }}
      >
        <svg width="96" height="96" viewBox={MARK_VIEWBOX}>
          <path d={MARK_T1} fill="#F5F7FA" />
          <path d={MARK_T2} fill="#F5F7FA" />
          <path d={MARK_P} fill="#3678FF" />
        </svg>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: -3, lineHeight: 1 }}>
            Le idee prendono forma.
          </div>
          <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: -3, lineHeight: 1, color: "#A7AFBD" }}>
            Il digitale fa il resto.
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#A7AFBD" }}>
          <span>Siti web · Software su misura · AI e automazione</span>
          <span style={{ color: "#3678FF" }}>Technology. Tailored. Progress.</span>
        </div>
      </div>
    ),
    size,
  );
}
