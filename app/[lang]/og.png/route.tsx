import { ImageResponse } from "next/og";
import { LANGS, type Lang } from "@/lib/i18n";
import { DICTS } from "@/lib/dict";
import { logoDataUri } from "@/lib/logo";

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
        {/* Illes Medes en el horizonte */}
        <svg width="420" height="120" viewBox="0 0 42 12" style={{ position: "absolute", left: 700, top: 262 }}>
          <path d="M0 12 C3 5 7 1 11 1 C14 1 16 4 18 7 C19 5 21 4 23 5 C25 6 27 9 28 12 Z" fill="#2f5f86" />
          <path d="M30 12 L32.5 5 L34 8 L36 12 Z" fill="#2f5f86" />
          <path d="M37 12 Q39.5 9 42 12 Z" fill="#2f5f86" />
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: 380, bottom: 0, background: "linear-gradient(#1b6fb3, #0a2a4f)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, bottom: 0, background: "#e9cf9c" }} />
        <div style={{ position: "absolute", left: 80, top: 80, display: "flex", flexDirection: "column", color: "#fff" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 44, fontWeight: 800 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoDataUri()} width={64} height={64} alt="" />
            <div style={{ display: "flex" }}>
              <span>Meteo</span><span style={{ color: "#fcd34d", marginLeft: -9 }}>Pals</span>
            </div>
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
