"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Droplets, ExternalLink, LifeBuoy } from "lucide-react";
import { usePrefs } from "./prefs";
import { BEACH_SERVICES, LINKS, OFFICIAL, OFFICIAL_FLAG_COLORS, SEASON_2026, SERVICES_DATE, WARN_COLORS } from "@/lib/official";

type Warning = { level: number; kind: string; onset: string; expires: string; es: string; en: string; web: string };
export type OfficialBeach = { name: string; date: string; flag: string; reason: string; jellyfish: string; sea: string; water: string };

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/* Avisos de AEMET para el Empordà (costa y tierra) */
export function OfficialAlerts() {
  const { lang, t } = usePrefs();
  const O = OFFICIAL[lang].warn;
  const [ws, setWs] = useState<Warning[]>([]);
  useEffect(() => {
    fetch("/api/tiempo/avisos")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setWs(d.warnings ?? []))
      .catch(() => {});
  }, []);
  if (!ws.length) return null;
  const fmt = new Intl.DateTimeFormat(t.locale, { weekday: "short", day: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
  return (
    <div className="mt-4 grid gap-2" role="alert">
      {ws.map((w) => (
        <div key={`${w.kind}${w.onset}`} className="rounded-3xl border-l-8 bg-[#0a2a4f]/75 p-4 backdrop-blur-md" style={{ borderColor: WARN_COLORS[w.level] ?? WARN_COLORS[2] }}>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-sky-100">
            <AlertTriangle width={16} height={16} aria-hidden style={{ color: WARN_COLORS[w.level] }} /> {O.title}
          </div>
          <div className="mt-1 text-lg font-bold">
            {O.levels[w.level] ?? O.levels[2]} · {O.kinds[w.kind] ?? w.kind} · {O.zone}
          </div>
          <div className="text-sm text-sky-100">{O.when(fmt.format(new Date(w.onset)), fmt.format(new Date(w.expires)))}</div>
          <p className="mt-1.5 text-[15px] leading-snug">
            {O.detail && <span className="text-sky-200">{O.detail} </span>}
            {w.es}
          </p>
          <a href={w.web || LINKS.aemet} target="_blank" rel="noopener" className="mt-1.5 inline-flex min-h-9 items-center gap-1 text-xs text-sky-200 underline-offset-2 hover:text-white hover:underline">
            {O.source} <ExternalLink width={12} height={12} aria-hidden />
          </a>
        </div>
      ))}
    </div>
  );
}

/* Último parte oficial de las playas de Pals; solo se devuelve si es de hoy o de ayer (temporada de baño) */
export function useOfficialBeaches() {
  const [b, setB] = useState<OfficialBeach[] | null>(null);
  useEffect(() => {
    fetch("/api/tiempo/platges")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const y = new Date();
        y.setDate(y.getDate() - 1);
        const fresh = (d?.beaches ?? []).filter((x: OfficialBeach) => x.date >= ymd(y) && x.flag);
        setB(fresh);
      })
      .catch(() => setB([]));
  }, []);
  return b;
}

export function OfficialFlags({ beaches }: { beaches: OfficialBeach[] }) {
  const { lang, t } = usePrefs();
  const F = OFFICIAL[lang].flag;
  const fmt = new Intl.DateTimeFormat(t.locale, { day: "numeric", month: "long" });
  return (
    <div className="mt-3 rounded-3xl border border-white/15 bg-[#0a2a4f]/60 p-4 backdrop-blur-md" aria-live="polite">
      <div className="text-sm text-sky-100">{F.title}</div>
      <ul className="mt-2 grid gap-3 sm:grid-cols-2">
        {beaches.map((b) => {
          const c = OFFICIAL_FLAG_COLORS[b.flag] ?? "#94a3b8";
          const extra = [F.sea[b.sea] ?? b.sea, F.clarity[b.water] ?? b.water].filter(Boolean).join(" · ");
          return (
            <li key={b.name} className="flex items-start gap-3">
              <svg width="30" height="36" viewBox="0 0 34 40" aria-hidden className="shrink-0">
                <rect x="2" y="2" width="3" height="36" rx="1.5" fill="#e2e8f0" />
                <path d="M5 4 H32 L27 12 L32 20 H5 Z" fill={c} />
              </svg>
              <div className="min-w-0 text-sm">
                <b className="block text-base">{b.name}</b>
                <span className="font-bold" style={{ color: c }}>
                  {F.names[b.flag] ?? b.flag}
                </span>
                {b.reason && <span className="text-sky-100"> · {b.reason}</span>}
                {extra && <span className="block text-sky-100">{extra}</span>}
                {b.jellyfish && (
                  <span className="block text-sky-100">
                    {F.jelly}: {b.jellyfish.split(";")[0].split(",").slice(0, 2).join(", ")}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <a href={LINKS.beachStatus} target="_blank" rel="noopener" className="mt-2 inline-flex min-h-9 items-center gap-1 text-xs text-sky-200 underline-offset-2 hover:text-white hover:underline">
        {F.source} · {F.when(fmt.format(new Date(`${beaches[0].date}T12:00`)))} <ExternalLink width={12} height={12} aria-hidden />
      </a>
    </div>
  );
}

/* Servicios oficiales de cada playa y calidad del agua */
export function BeachInfo() {
  const { lang, t } = usePrefs();
  const I = OFFICIAL[lang].info;
  const d = (x: string) => new Intl.DateTimeFormat(t.locale, { day: "numeric", month: "long" }).format(new Date(`${x}T12:00`));
  const link = "inline-flex min-h-10 items-center gap-1.5 text-sm text-sky-200 underline-offset-2 hover:text-white hover:underline";
  return (
    <section className="mx-auto max-w-3xl px-4 pt-8" aria-labelledby="s-beach">
      <h2 id="s-beach" className="flex items-center gap-2 text-2xl font-bold">
        <LifeBuoy width={22} height={22} aria-hidden className="text-amber-300" /> {I.title}
      </h2>
      <p className="mt-2 text-sky-100">{I.season(d(SEASON_2026.from), d(SEASON_2026.to))}</p>
      <p className="mt-2 rounded-2xl bg-amber-400/15 p-3 text-sm">{I.sand}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {BEACH_SERVICES.map((b) => (
          <div key={b.name} className="rounded-3xl border border-white/10 bg-white/5 p-4">
            <h3 className="font-bold">{b.name}</h3>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {b.services.map((s) => (
                <li key={s} className="rounded-full bg-sky-400/15 px-2.5 py-1 text-xs text-sky-50">
                  {I.services[s]}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <a href={LINKS.servicesData} target="_blank" rel="noopener" className={`${link} mt-1 text-xs`} data-date={SERVICES_DATE}>
        {I.servicesSource} <ExternalLink width={12} height={12} aria-hidden />
      </a>
      <div className="mt-3 rounded-3xl border border-white/10 bg-white/5 p-4">
        <h3 className="flex items-center gap-2 font-bold">
          <Droplets width={18} height={18} aria-hidden className="text-sky-300" /> {I.waterTitle}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-sky-100">{I.water}</p>
        <div className="mt-1 flex flex-wrap gap-x-4">
          <a href={LINKS.waterQuality} target="_blank" rel="noopener" className={link}>
            {I.waterLink} <ExternalLink width={14} height={14} aria-hidden />
          </a>
          <a href={LINKS.nayade} target="_blank" rel="noopener" className={link}>
            {I.nayadeLink} <ExternalLink width={14} height={14} aria-hidden />
          </a>
        </div>
      </div>
    </section>
  );
}
