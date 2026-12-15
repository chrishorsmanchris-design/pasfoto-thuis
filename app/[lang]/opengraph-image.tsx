import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { BRAND } from "@/lib/brand";
import { intlStaticParams, langFrom } from "@/lib/i18n/page";
import { site } from "@/lib/i18n/site";

export const generateStaticParams = intlStaticParams;
export const alt = BRAND.name;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Deelplaatje (Open Graph en Twitter) in de taal van de pagina. */
export default async function OpengraphImage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langFrom(params).catch(() => null);
  if (!lang) notFound();
  const m = site(lang).meta;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#eaf0ff", color: "#0f172a" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 40, fontWeight: 700 }}>
          <div style={{ display: "flex", width: 64, height: 64, borderRadius: 16, background: "#2453d6", color: "white", alignItems: "center", justifyContent: "center" }}>P</div>
          {BRAND.name}
        </div>
        <div style={{ marginTop: 40, fontSize: 72, fontWeight: 800, lineHeight: 1.05 }}>{m.ogTitle}</div>
        <div style={{ marginTop: 28, fontSize: 36, color: "#334155" }}>{m.ogLine}</div>
      </div>
    ),
    size,
  );
}
