import { ImageResponse } from "next/og";
import { BRAND } from "@/lib/brand";

export const alt = `${BRAND.name}: pasfoto thuis maken`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Standaard deelplaatje (Open Graph en Twitter) voor alle pagina's. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#eaf0ff", color: "#0f172a" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 40, fontWeight: 700 }}>
          <div style={{ display: "flex", width: 64, height: 64, borderRadius: 16, background: "#2453d6", color: "white", alignItems: "center", justifyContent: "center" }}>P</div>
          {BRAND.name}
        </div>
        <div style={{ marginTop: 40, fontSize: 72, fontWeight: 800, lineHeight: 1.05 }}>Pasfoto thuis maken, in de bus.</div>
        <div style={{ marginTop: 28, fontSize: 36, color: "#334155" }}>Gratis check op de eisen. Betaal met iDEAL pas als hij klopt.</div>
      </div>
    ),
    size,
  );
}
