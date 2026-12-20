import { ImageResponse } from "next/og";
import { MARK_P, MARK_T1, MARK_T2, MARK_VIEWBOX } from "@/lib/mark";

/** Generated at build time (also required by the static GitHub Pages export). */
export const dynamic = "force-static";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0B0D12" }}>
        <svg width="120" height="120" viewBox={MARK_VIEWBOX}>
          <path d={MARK_T1} fill="#F5F7FA" />
          <path d={MARK_T2} fill="#F5F7FA" />
          <path d={MARK_P} fill="#3678FF" />
        </svg>
      </div>
    ),
    size,
  );
}
