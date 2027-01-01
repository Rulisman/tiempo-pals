"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Droplets, ExternalLink, LifeBuoy, Wind } from "lucide-react";
import { usePrefs } from "./prefs";
import { BEACH_SERVICES, LINKS, OFFICIAL, OFFICIAL_FLAG_COLORS, SEASON_2026, SERVICES_DATE, WARN_COLORS } from "@/lib/official";

export type Warning = { level: number; kind: string; zone?: "coast" | "land"; onset: string; expires: string; es: string; en: string; web: string;
  tr?: Partial<Record<"ca" | "en" | "fr" | "de" | "nl", string>>;
  auto?: Partial<Record<"ca" | "en" | "fr" | "de" | "nl", boolean>>;
};
export type OfficialBeach = { name: string; date: string; flag: string; reason: string; jellyfish: string; sea: string; water: string };

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/* Hora local de Pals de una fecha ISO, como "2026-12-28T10:00", para compararla con las horas de Open-Meteo */
const MADRID = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" });
export function madridHour(iso: string) {
  const p = Object.fromEntries(MADRID.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:00`;
}

/* Una sola petición por página aunque varios componentes pidan lo mismo */
const once = new Map<string, Promise<any>>();
const getJSON = (u: string) => {
  if (!once.has(u)) once.set(u, fetch(u).then((r) => (r.ok ? r.json() : null)).catch(() => null));
  return once.get(u)!;
};

/* null mientras carga; [] si no hay avisos o la fuente no responde */
export function useWarnings() {
  const [ws, setWs] = useState<Warning[] | null>(null);
  useEffect(() => {
    getJSON("/api/tiempo/avisos").then((d) => setWs(d?.warnings ?? []));
  }, []);
  return ws;
}

/* ¿El aviso coincide con las horas de playa (10–19 h) de ese día? */
export const warningOnDay = (w: Warning, date: string) => madridHour(w.onset) < `${date}T19:00` && madridHour(w.expires) > `${date}T10:00`;

type Local = { wind: number; gust: number; wave: number | null };
function useLocal(ws: Warning[]) {
  const [f, setF] = useState<any>(null);
  const [m, setM] = useState<any>(null);
  useEffect(() => {
    if (!ws.length) return;
    getJSON("/api/tiempo/forecast").then((d) => setF(d ?? false));
    getJSON("/api/tiempo/marine").then((d) => setM(d ?? false));
  }, [ws.length]);
  const calc = (w: Warning): Local | null => {
    if (!f?.hourly) return null;
    const from = madridHour(w.onset);
    const to = madridHour(w.expires);
    let wind = 0, gust = 0, n = 0;
    f.hourly.time.forEach((t: string, i: number) => {
      if (t >= from && t <= to) {
        n++;
        wind = Math.max(wind, f.hourly.wind_speed_10m[i] ?? 0);
        gust = Math.max(gust, f.hourly.wind_gusts_10m[i] ?? 0);
      }
    });
    if (!n) return null;
    let wave: number | null = null;
    m?.hourly?.time.forEach((t: string, i: number) => {
      const h = m.hourly.wave_height[i];
      if (t >= from && t <= to && h != null) wave = Math.max(wave ?? 0, h);
    });
    return { wind, gust, wave };
  };
  /* El recuadro se pinta cuando han llegado la previsión y el mar (o la previsión ha fallado) */
  return { calc, loaded: f !== null && (m !== null || f === false) };
}

/* Avisos de AEMET para el Empordà, con la zona que cubren y lo previsto en la playa de Pals en esas horas */
export function OfficialAlerts({ warnings, context = "beach" }: { warnings?: Warning[] | null; context?: "beach" | "kite" }) {
  const { lang, t, wind } = usePrefs();
  const O = OFFICIAL[lang].warn;
  const own = useWarnings();
  const ws = (warnings !== undefined ? warnings : own) ?? [];
  const local = useLocal(ws);
  const [full, setFull] = useState(false);
  if (!ws.length) return null;
  const fmt = new Intl.DateTimeFormat(t.locale, { weekday: "short", day: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
  const dec = (x: number) => x.toLocaleString(t.locale, { maximumFractionDigits: 1 });
  /* En la página de kite todo va en nudos */
  const spd = (kmh: number) => wind(kmh);
  /* Todos los avisos en una sola tarjeta: el más próximo completo y los siguientes plegados */
  const list = [...ws].sort((x, y) => x.onset.localeCompare(y.onset));
  const top = Math.max(...list.map((w) => w.level));
  const anyCoast = list.some((w) => w.zone !== "land");
  const anyLand = list.some((w) => w.zone === "land");
  const head = (w: Warning) => `${O.levels[w.level] ?? O.levels[2]} · ${O.kinds[w.kind] ?? w.kind} · ${O.zone}`;
  const when = (w: Warning) => O.when(fmt.format(new Date(w.onset)), fmt.format(new Date(w.expires)));
  const body = (w: Warning) => {
    const L = local.calc(w);
    /* «Tranquilo en Pals»: sin rachas fuertes en la playa durante el aviso */
    const calm = L != null && L.gust < 40;
    return (
      <>
        {(() => {
          /* Traducción del detalle (AEMET solo lo publica en castellano); si no hay, el original */
          const tl = lang === "es" ? undefined : (lang as Exclude<typeof lang, "es">);
          const tr = tl ? w.tr?.[tl] : undefined;
          if (!tr)
            return (
              <p className="mt-1.5 text-[15px] leading-snug">
                {O.detail && <span className="text-sky-200">{O.detail} </span>}
                {w.es}
              </p>
            );
          return (
            <>
              <p className="mt-1.5 text-[15px] leading-snug">
                <span className="text-sky-200">{w.auto?.[tl!] ? O.detailAuto : O.detailTr} </span>
                {tr}
              </p>
              <details className="mt-1 text-sm text-sky-200">
                <summary className="inline-flex min-h-9 cursor-pointer items-center underline-offset-2 hover:text-white hover:underline">{O.original}</summary>
                <p lang="es" className="mt-1 text-sky-100">{w.es}</p>
              </details>
            </>
          );
        })()}
        {!local.loaded && <div className="mt-2 h-[72px] animate-pulse rounded-2xl bg-white/10" aria-hidden />}
        {L && (
          <p className="mt-2 rounded-2xl bg-white/10 p-2.5 text-sm font-semibold leading-snug">
            {O.local(spd(L.wind), spd(L.gust), L.wave != null ? dec(L.wave) : null)}
            {w.zone !== "land" && calm && <span className="mt-1 block font-normal text-sky-100">{context === "kite" ? O.calmKite : O.calmBeach}</span>}
          </p>
        )}
      </>
    );
  };
  const [first, ...rest] = list;
  /* Con 3 avisos o más: resumen de una línea por día y el detalle completo plegado */
  const compact = list.length >= 3;
  const dayKey = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Europe/Madrid" });
  const dayName = new Intl.DateTimeFormat(t.locale, { weekday: "long", day: "numeric", timeZone: "Europe/Madrid" });
  const hm = new Intl.DateTimeFormat(t.locale, { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" });
  const byDay = new Map<string, Warning[]>();
  for (const w of list) {
    const k = dayKey.format(new Date(w.onset));
    byDay.set(k, [...(byDay.get(k) ?? []), w]);
  }
  const days = [...byDay.values()].map((g) => {
    const lv = Math.max(...g.map((w) => w.level));
    const start = g.reduce((a, w) => (w.onset < a ? w.onset : a), g[0].onset);
    const end = g.reduce((a, w) => (w.expires > a ? w.expires : a), g[0].expires);
    const kinds = [...new Set(g.map((w) => O.kinds[w.kind] ?? w.kind))].join(", ");
    const gusts = g.map((w) => local.calc(w)?.gust ?? 0);
    return { key: start, lv, start, end, kinds, gust: Math.max(0, ...gusts) };
  });
  const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
  return (
    <div className="mt-4 rounded-3xl border-l-8 bg-[#0a2a4f]/75 p-4 backdrop-blur-md" style={{ borderColor: WARN_COLORS[top] ?? WARN_COLORS[2] }} role="alert">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-sky-100">
        <AlertTriangle width={16} height={16} aria-hidden style={{ color: WARN_COLORS[top] }} /> {O.title}
        {list.length > 1 && <span className="rounded-full bg-white/15 px-2 py-0.5 normal-case tracking-normal">{list.length}</span>}
      </div>
      {compact && (
        <ul className="mt-2 grid gap-1.5">
          {days.map((d) => (
            <li key={d.key} className="flex items-start gap-2.5 rounded-2xl bg-white/5 px-3 py-2">
              <span aria-hidden className="mt-1.5 inline-block h-3 w-3 shrink-0 rounded-full" style={{ background: WARN_COLORS[d.lv] ?? WARN_COLORS[2] }} />
              <span className="min-w-0 flex-1 leading-snug">
                <span className="flex flex-wrap items-baseline justify-between gap-x-2">
                  <b>{cap(dayName.format(new Date(d.start)))}</b>
                  <span className="text-sm tabular-nums text-sky-100">
                    {hm.format(new Date(d.start))}–{hm.format(new Date(d.end))}
                  </span>
                </span>
                <span className="block text-sm">
                  <span style={{ color: WARN_COLORS[d.lv] }}>{O.levels[d.lv] ?? O.levels[2]}</span> · {d.kinds}
                </span>
                {d.gust >= 40 && (
                  <span className="mt-0.5 flex items-center gap-1 text-sm font-bold text-amber-300">
                    <Wind width={14} height={14} aria-hidden /> {O.foldedGust(spd(d.gust))}
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
      {compact && (
        <button
          onClick={() => setFull((x) => !x)}
          aria-expanded={full}
          className="mt-2 min-h-11 w-full cursor-pointer rounded-2xl border border-white/15 bg-white/10 px-4 text-sm font-semibold transition hover:bg-white/15 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
        >
          {full ? O.hideAll : O.showAll(list.length)}
        </button>
      )}
      {(!compact || full) && (
        <div className={compact ? "mt-3 border-t border-white/10 pt-3" : ""}>
      <div className="mt-1 text-lg font-bold">{head(first)}</div>
      <div className="text-sm text-sky-100">{when(first)}</div>
      {body(first)}
      {rest.map((w) => (
        <details key={`${w.kind}${w.zone}${w.onset}`} className="group mt-3 border-t border-white/10 pt-2">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2">
            <span aria-hidden className="inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: WARN_COLORS[w.level] ?? WARN_COLORS[2] }} />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold leading-snug">{head(w)}</span>
              <span className="block text-sm text-sky-100">{when(w)}</span>
              {(() => {
                const L = local.calc(w);
                return L && L.gust >= 40 ? (
                  <span className="mt-0.5 flex items-center gap-1 text-sm font-bold text-amber-300">
                    <Wind width={14} height={14} aria-hidden /> {O.foldedGust(spd(L.gust))}
                  </span>
                ) : null;
              })()}
            </span>
            <span aria-hidden className="text-xl text-sky-300 transition group-open:rotate-45">+</span>
          </summary>
          {body(w)}
        </details>
      ))}
        </div>
      )}
      <p className="mt-3 text-sm leading-snug text-sky-100">
        {anyCoast && O.zoneCoast} {anyLand && O.zoneLand}
      </p>
      <a href={first.web || LINKS.aemet} target="_blank" rel="noopener" className="mt-1.5 inline-flex min-h-9 items-center gap-1 text-xs text-sky-200 underline-offset-2 hover:text-white hover:underline">
        {O.source} <ExternalLink width={12} height={12} aria-hidden />
      </a>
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
