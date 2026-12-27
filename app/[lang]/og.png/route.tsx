import { ImageResponse } from "next/og";
import { LANGS, type Lang } from "@/lib/i18n";
import { DICTS } from "@/lib/dict";

export const dynamic = "force-static";
export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

/* Imagen para compartir en WhatsApp y redes, una por idioma */
export async function GET(_: Request, { params }: { params: Promise<{ lang: string }> }) {
  const t = DICTS[(await params).lang as Lang];
  return new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, display: "flex", position: "relative", background: "linear-gradient(#1d5fa8, #7cc0ea)", fontFamily: "sans-serif" }}>
        <div style={{ position: "absolute", left: 930, top: 90, width: 150, height: 150, borderRadius: 75, background: "#fde68a" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 380, bottom: 0, background: "linear-gradient(#1b6fb3, #0a2a4f)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, bottom: 0, background: "#e9cf9c" }} />
        <div style={{ position: "absolute", left: 80, top: 80, display: "flex", flexDirection: "column", color: "#fff" }}>
          <div style={{ display: "flex", fontSize: 44, fontWeight: 800 }}>
            Meteo<span style={{ color: "#fcd34d" }}>Pals</span>
          </div>
          <div style={{ marginTop: 24, fontSize: 76, fontWeight: 800, lineHeight: 1.05, maxWidth: 820 }}>{t.ui.h1}</div>
          <div style={{ marginTop: 28, display: "flex", gap: 16, fontSize: 32 }}>
            {[t.hist.metrics.wind, t.ui.water, t.ui.waves, t.ui.forecast].map((x) => (
              <div key={x} style={{ display: "flex", padding: "8px 20px", borderRadius: 40, background: "rgba(10,42,79,.6)" }}>
                {x}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
