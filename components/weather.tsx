"use client";

import { RADAR } from "@/lib/radar";
import { Fragment, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowUp, ChevronRight, Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSun, Droplets, RefreshCw, Share2, Snowflake, Sun, Sunrise, Thermometer, Umbrella, Waves, Wind, BarChart3, MapPin, X, type LucideIcon } from "lucide-react";
import { KMH_PER_KN, NAUTIC, VERDICT_COLORS, hourVerdict } from "@/lib/nautic";
import { SECTIONS } from "@/lib/sections";
import RadarMap from "./radar-map";
import { OFFICIAL } from "@/lib/official";
import { OfficialAlerts, OfficialFlags, useOfficialBeaches, useWarnings, warningOnDay, type Warning } from "./official";
import Historico from "@/components/historico";
import Header from "@/components/header";
import { usePrefs } from "@/components/prefs";
import { DICTS, type Dict } from "@/lib/dict";
import type { Lang } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";
import HeroPhoto from "./hero-photo";

/* Platja de Pals (Baix Empordà). El punto marino está un poco mar adentro para que haya datos de agua. */
const CACHE_KEY = "pals-tiempo-v1";

/* Los datos pasan por /api/tiempo, que los pide a Open-Meteo y los guarda en caché para todos */
const FORECAST_URL = "/api/tiempo/forecast";
const MARINE_URL = "/api/tiempo/marine";

type Forecast = {
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    weather_code: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    wind_gusts_10m: number;
    is_day: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
    wind_speed_10m: number[];
    wind_direction_10m: number[];
    wind_gusts_10m: number[];
    precipitation_probability: (number | null)[];
    uv_index: (number | null)[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    wind_speed_10m_max: number[];
    wind_gusts_10m_max: number[];
    wind_direction_10m_dominant: number[];
    precipitation_probability_max: (number | null)[];
    uv_index_max: (number | null)[];
    sunrise: string[];
    sunset: string[];
    precipitation_sum?: (number | null)[];
  };
};

type Marine = {
  current?: { sea_surface_temperature: number | null; wave_height: number | null; wave_period?: number | null; swell_wave_height?: number | null; swell_wave_period?: number | null };
  hourly: { time: string[]; sea_surface_temperature: (number | null)[]; wave_height: (number | null)[] };
  daily: { time: string[]; wave_height_max: (number | null)[] };
};

type Data = { f: Forecast; m: Marine | null; at: number };

/* ---------- utilidades ---------- */

const windName = (t: Dict, deg: number) => t.winds[Math.round((((deg % 360) + 360) % 360) / 45) % 8];

function windWord(t: Dict, kmh: number) {
  const w = t.windWords;
  if (kmh < 6) return w[0];
  if (kmh < 12) return w[1];
  if (kmh < 20) return w[2];
  if (kmh < 29) return w[3];
  if (kmh < 39) return w[4];
  if (kmh < 50) return w[5];
  return w[6];
}

function sky(t: Dict, code: number): { t: string; I: LucideIcon } {
  const k = t.sky;
  if (code === 0) return { t: k.clear, I: Sun };
  if (code <= 2) return { t: k.partly, I: CloudSun };
  if (code === 3) return { t: k.overcast, I: Cloud };
  if (code === 45 || code === 48) return { t: k.fog, I: CloudFog };
  if (code >= 51 && code <= 57) return { t: k.drizzle, I: CloudDrizzle };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { t: k.rain, I: CloudRain };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { t: k.snow, I: Snowflake };
  if (code >= 95) return { t: k.storm, I: CloudLightning };
  return { t: k.variable, I: CloudSun };
}

/* Bandera orientativa (no oficial) con las olas y el viento previstos */
function flagLevel(d: Day): 0 | 1 | 2 | null {
  if (d.wave == null) return null;
  if (d.wave >= 1.5 || d.gust >= 60) return 2;
  if (d.wave >= 0.8 || d.wind >= 25 || d.gust >= 45) return 1;
  return 0;
}
const FLAG = ["#22c55e", "#facc15", "#ef4444"];
/* Temporada de baño con socorristas: de junio a septiembre */
const bathingSeason = (date: string) => {
  const m = Number(date.slice(5, 7));
  return m >= 6 && m <= 9;
};

function uvLevel(uv: number) {
  if (uv < 3) return 0;
  if (uv < 6) return 1;
  if (uv < 8) return 2;
  if (uv < 11) return 3;
  return 4;
}

const r = (n: number | null | undefined) => (n == null || Number.isNaN(n) ? "–" : Math.round(n).toString());
const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parseDay = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
};
function dayLabel(t: Dict, i: number, date: string) {
  if (i === -1) return t.ui.yesterday;
  if (i === 0) return t.ui.today;
  if (i === 1) return t.ui.tomorrow;
  if (i === 2) return t.ui.dayAfter;
  const s = new Intl.DateTimeFormat(t.locale, { weekday: "long", day: "numeric", month: "long" }).format(parseDay(date));
  return s.charAt(0).toUpperCase() + s.slice(1);
}
const shortDay = (t: Dict, date: string) => new Intl.DateTimeFormat(t.locale, { weekday: "short", day: "numeric" }).format(parseDay(date));

const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
const max = (a: number[]) => (a.length ? Math.max(...a) : null);

/* Resumen de un día en horas de playa (10 a 19 h) */
function summarize(d: Data, i: number) {
  const date = d.f.daily.time[i];
  const idx = d.f.hourly.time
    .map((t, k) => ({ t, k }))
    .filter(({ t }) => t.startsWith(date))
    .filter(({ t }) => {
      const h = Number(t.slice(11, 13));
      return h >= 10 && h <= 19;
    })
    .map(({ k }) => k);
  const H = d.f.hourly;
  const wind = max(idx.map((k) => H.wind_speed_10m[k])) ?? d.f.daily.wind_speed_10m_max[i];
  const gust = max(idx.map((k) => H.wind_gusts_10m[k])) ?? d.f.daily.wind_gusts_10m_max[i];
  const rain = max(idx.map((k) => H.precipitation_probability[k] ?? 0)) ?? d.f.daily.precipitation_probability_max[i] ?? 0;
  const tmax = d.f.daily.temperature_2m_max[i];
  const tmin = d.f.daily.temperature_2m_min[i];
  let water: number | null = null;
  let wave: number | null = null;
  if (d.m) {
    const mi = d.m.hourly.time.map((t, k) => ({ t, k })).filter(({ t }) => t.startsWith(date)).map(({ k }) => k);
    water = avg(mi.map((k) => d.m!.hourly.sea_surface_temperature[k]).filter((v): v is number => v != null));
    const di = d.m.daily.time.indexOf(date);
    wave = di >= 0 ? d.m.daily.wave_height_max[di] ?? null : null;
  }
  return {
    date,
    code: d.f.daily.weather_code[i],
    tmax,
    tmin,
    wind,
    gust,
    dir: d.f.daily.wind_direction_10m_dominant[i],
    rain,
    uv: d.f.daily.uv_index_max[i],
    sunrise: d.f.daily.sunrise?.[i]?.slice(11, 16) ?? null,
    sunset: d.f.daily.sunset?.[i]?.slice(11, 16) ?? null,
    water,
    wave,
  };
}
type Day = ReturnType<typeof summarize>;

type Verdict = { level: 0 | 1 | 2 | 3; title: string; why: string[] };
type Fmt = { t: Dict; wind: (kmh: number) => string; num: (v: number, dec?: number) => string };
/* Umbrales en km/h; el texto sale en la unidad elegida */
function verdict(s: Day, { t, wind, num }: Fmt): Verdict {
  const V = t.verdict;
  const bad: string[] = [];
  const meh: string[] = [];
  const good: string[] = [];
  if (s.wind >= 35 || s.gust >= 55) bad.push(V.veryWindy(wind(s.wind), wind(s.gust)));
  else if (s.wind >= 22 || s.gust >= 38) meh.push(V.windy(wind(s.wind), wind(s.gust)));
  else good.push(s.wind < 12 ? V.calm : V.breeze(wind(s.wind)));
  if (s.rain >= 60) bad.push(V.rainHigh(r(s.rain)));
  else if (s.rain >= 30) meh.push(V.rainMaybe(r(s.rain)));
  if (s.wave != null && s.wave >= 1.5) bad.push(V.seaRough(num(s.wave)));
  else if (s.wave != null && s.wave >= 0.8) meh.push(V.seaSome(num(s.wave)));
  else if (s.wave != null) good.push(V.seaCalm);
  if (s.tmax < 16) meh.push(V.cool(r(s.tmax)));
  else if (s.tmax >= 24) good.push(V.hot(r(s.tmax)));
  if (s.water != null && s.water < 18) meh.push(V.waterCold(r(s.water)));
  else if (s.water != null && s.water >= 22) good.push(V.waterGood(r(s.water)));
  if (bad.length) return { level: 0, title: V.titles[0], why: [...bad, ...meh] };
  if (meh.length >= 2) return { level: 1, title: V.titles[1], why: meh };
  if (meh.length === 1) return { level: 2, title: V.titles[2], why: [...meh, ...good] };
  return { level: 3, title: V.titles[3], why: good };
}
/* Avisos oficiales: naranja o rojo bajan el veredicto a «Mejor otro día»; amarillo añade una línea de precaución */
function withWarnings(v: Verdict, date: string, ws: Warning[], lang: Lang): Verdict {
  const W = OFFICIAL[lang].warn;
  const on = ws.filter((w) => warningOnDay(w, date));
  if (!on.length) return v;
  const lines = on.map((w) => W.verdict(W.levels[w.level] ?? W.levels[2], W.kinds[w.kind] ?? w.kind));
  if (on.some((w) => w.level >= 3)) return { level: 0, title: DICTS[lang].verdict.titles[0], why: [...lines, ...v.why] };
  return { ...v, why: [...v.why.slice(0, 2), ...lines] };
}

const LEVEL = [
  { bg: "#fb7185", ink: "#3b0a14" },
  { bg: "#fbbf24", ink: "#3a2600" },
  { bg: "#7dd3fc", ink: "#062a40" },
  { bg: "#f97316", ink: "#2a1000" },
];

/* ---------- piezas de interfaz ---------- */

function Arrow({ deg, size = 18 }: { deg: number; size?: number }) {
  /* El viento viene DE deg: la flecha apunta hacia donde sopla */
  return <ArrowUp aria-hidden style={{ transform: `rotate(${deg + 180}deg)` }} width={size} height={size} />;
}

function Compass({ deg, speed }: { deg: number; speed: number }) {
  const { t, windV, uLabel } = usePrefs();
  const w = windName(t, deg);
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[220px]">
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" aria-hidden>
        <circle cx="100" cy="100" r="92" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.35)" strokeWidth="1.5" />
        {Array.from({ length: 36 }, (_, i) => (
          <line key={i} x1="100" y1="10" x2="100" y2={i % 9 === 0 ? 22 : 16} stroke="rgba(255,255,255,.5)" strokeWidth={i % 9 === 0 ? 2 : 1} transform={`rotate(${i * 10} 100 100)`} />
        ))}
        {t.compass.map((l, i) => (
          <text key={i} x="100" y="40" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="700" transform={`rotate(${i * 90} 100 100)`}>
            {l}
          </text>
        ))}
        <g transform={`rotate(${deg + 180} 100 100)`} style={{ transition: "transform .8s ease" }}>
          <path d="M100 30 L114 70 L100 62 L86 70 Z" fill="#f97316" />
          <line x1="100" y1="62" x2="100" y2="160" stroke="#f97316" strokeWidth="5" strokeLinecap="round" />
        </g>
        <circle cx="100" cy="100" r="40" fill="#0a2a4f" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-bold leading-none">{windV(speed)}</span>
        <span className="text-xs text-sky-100">{uLabel}</span>
      </div>
      <p className="sr-only">
        {t.ui.windSr(w.n, w.d)}
      </p>
    </div>
  );
}

function Stat({ I, label, value, sub, href }: { I: LucideIcon; label: string; value: string; sub?: string; href?: string }) {
  const Box = href ? "a" : "div";
  return (
    <Box
      href={href}
      className={`rounded-3xl border border-white/15 bg-white/10 p-4 backdrop-blur-md ${href ? "transition hover:bg-white/20 focus-visible:outline-3 focus-visible:outline-orange-400" : ""}`}
    >
      <div className="flex items-center gap-2 text-sm text-sky-100">
        <I width={16} height={16} aria-hidden />
        {label}
      </div>
      <div className="mt-1 text-3xl font-bold leading-tight">{value}</div>
      {sub && <div className="text-sm text-sky-100">{sub}</div>}
    </Box>
  );
}

/* ---------- página ---------- */

/* view "home": portada · view "history": página del histórico (gráficas y días pasados) */
export default function Weather({ view = "home" }: { view?: "home" | "history" }) {
  const P = usePrefs();
  const { t, wind, num } = P;
  const fx: Fmt = { t, wind, num };
  const [data, setData] = useState<Data | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [sel, setSel] = useState(0);
  const [, tick] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const [fr, mr] = await Promise.all([fetch(FORECAST_URL), fetch(MARINE_URL).catch(() => null)]);
      if (!fr.ok) throw new Error("forecast " + fr.status);
      const f = (await fr.json()) as Forecast;
      let m: Marine | null = null;
      if (mr && mr.ok) {
        try {
          m = (await mr.json()) as Marine;
        } catch {
          m = null;
        }
      }
      const d: Data = { f, m, at: Date.now() };
      setData(d);
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(d));
      } catch {}
    } catch {
      setErr("x");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const c = localStorage.getItem(CACHE_KEY);
      if (c) setData(JSON.parse(c) as Data);
    } catch {}
    load();
    const onVis = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onVis);
    const t = setInterval(() => tick((x) => x + 1), 60000);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      clearInterval(t);
    };
  }, [load]);

  /* Descarta los días ya pasados si se muestran datos guardados de otro día */
  const offset = useMemo(() => {
    if (!data) return 0;
    const i = data.f.daily.time.indexOf(ymd(new Date()));
    return i < 0 ? 0 : i;
  }, [data]);

  const all = useMemo(() => (data ? data.f.daily.time.map((_, k) => summarize(data, k)) : []), [data]);
  const days = useMemo(() => all.slice(offset), [all, offset]);
  const past = useMemo(() => all.slice(0, offset).reverse(), [all, offset]);
  const [showAll, setShowAll] = useState(false);
  const [showTrend, setShowTrend] = useState(false);
  /* El detalle de un día se abre justo debajo del día tocado; tocarlo otra vez lo cierra */
  const [open, setOpen] = useState(false);
  const pick = (i: number) => {
    if (open && i === sel) {
      setOpen(false);
      return;
    }
    setSel(i);
    setOpen(true);
    setTimeout(() => document.getElementById("detalle")?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 60);
  };
  const S2 = SECTIONS[P.lang];

  const cur = data?.f.current;
  const water = data?.m?.current?.sea_surface_temperature ?? days[0]?.water ?? null;
  const waveNow = data?.m?.current?.wave_height ?? null;
  const wavePer = data?.m?.current?.wave_period ?? null;
  const officialBeaches = useOfficialBeaches();
  const O = OFFICIAL[P.lang];
  /* Próximas 48 horas desde la hora actual */
  const next24 = (() => {
    if (!data) return [];
    const H = data.f.hourly;
    const nowH = new Date();
    const key = `${nowH.getFullYear()}-${String(nowH.getMonth() + 1).padStart(2, "0")}-${String(nowH.getDate()).padStart(2, "0")}T${String(nowH.getHours()).padStart(2, "0")}:00`;
    const i0 = H.time.indexOf(key);
    if (i0 < 0) return [];
    const waves = new Map<string, number | null>();
    data.m?.hourly.time.forEach((x, i) => waves.set(x, data.m!.hourly.wave_height[i]));
    return H.time.slice(i0, i0 + 48).map((time, k) => {
      const i = i0 + k;
      return { time, code: H.weather_code[i], temp: H.temperature_2m[i], wind: H.wind_speed_10m[i], gust: H.wind_gusts_10m[i], dir: H.wind_direction_10m[i], wave: waves.get(time) ?? null };
    });
  })();
  /* Kite y windsurf hoy: la franja navegable más larga entre las 8 y las 20 h, y el viento de ahora */
  const kite = (() => {
    if (!data) return null;
    const H = data.f.hourly;
    const d0 = new Date();
    const today = ymd(d0);
    const nowH = d0.getHours();
    const pad = (n: number) => String(n).padStart(2, "0");
    const at = (i: number) => ({
      kmh: H.wind_speed_10m[i],
      v: hourVerdict(H.wind_speed_10m[i] / KMH_PER_KN, H.wind_gusts_10m[i] / KMH_PER_KN, H.wind_direction_10m[i]),
    });
    let best: { a: number; b: number } | null = null;
    let run: { a: number; b: number } | null = null;
    H.time.forEach((time, i) => {
      if (!time.startsWith(today)) return;
      const h = Number(time.slice(11, 13));
      if (h < Math.max(8, nowH) || h > 20) return;
      if (at(i).v === 1) {
        run = run && run.b === h - 1 ? { a: run.a, b: h } : { a: h, b: h };
        if (!best || run.b - run.a > best.b - best.a) best = { ...run };
      } else run = null;
    });
    const iNow = H.time.indexOf(`${today}T${pad(nowH)}:00`);
    const b = best as { a: number; b: number } | null;
    return { best: b ? `${pad(b.a)}–${pad(b.b + 1)} h` : null, now: iNow >= 0 ? at(iNow) : null };
  })();
  const warnings = useWarnings();
  const vd = (d: Day) => withWarnings(verdict(d, fx), d.date, warnings ?? [], P.lang);
  /* El bloque principal espera a los avisos y al parte de las playas (máx. 2,5 s) para no saltar al cargar */
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setWaited(true), 2500);
    return () => clearTimeout(id);
  }, []);
  const ready = !!data && ((warnings !== null && officialBeaches !== null) || waited);
  const today = days[0] ? vd(days[0]) : null;
  const day = all[Math.min(Math.max(offset + sel, 0), Math.max(all.length - 1, 0))];
  const dayV = day ? vd(day) : null;

  const renderDay = (d: Day, i: number) => {
    const v = vd(d);
    const S = sky(t, d.code);
    const active = open && i === sel;
    return (
      <button
        key={d.date}
        onClick={() => pick(i)}
        aria-pressed={active}
        className={`grid min-h-[64px] cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border p-3 text-left transition hover:bg-white/15 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-400 active:scale-[.99] ${
          active ? "border-orange-400 bg-white/15" : "border-white/10 bg-white/5"
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <S.I width={28} height={28} aria-hidden className="shrink-0 text-amber-200" />
          <div className="min-w-0">
            <div className="truncate font-semibold">
              {i <= 2 ? dayLabel(t, i, d.date) : shortDay(t, d.date)}
              {i === 3 && <span className="font-normal text-sky-200"> · {t.ui.in3}</span>}
              {i === 7 && <span className="font-normal text-sky-200"> · {t.ui.in7}</span>}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 text-sm text-sky-100">
              <span>
                {r(d.tmin)}° / {r(d.tmax)}°
              </span>
              <span className="inline-flex items-center gap-1">
                <Arrow deg={d.dir} size={14} />
                {wind(d.wind)} · {t.ui.gustsShort(P.windV(d.gust))}
              </span>
              {d.water != null && <span>{t.ui.waterShort(r(d.water))}</span>}
            </div>
          </div>
        </div>
        <span className="rounded-full px-3 py-1 text-sm font-semibold" style={{ background: LEVEL[v.level].bg, color: LEVEL[v.level].ink }}>
          {v.title}
        </span>
      </button>
    );
  };

  const hours = useMemo(() => {
    if (!data || !day) return [];
    const H = data.f.hourly;
    return H.time
      .map((t, k) => ({ t, k }))
      .filter(({ t }) => t.startsWith(day.date))
      .filter(({ t }) => {
        const h = Number(t.slice(11, 13));
        return h >= 7 && h <= 21 && h % 2 === 1;
      })
      .map(({ t, k }) => ({
        h: t.slice(11, 16),
        temp: H.temperature_2m[k],
        code: H.weather_code[k],
        wind: H.wind_speed_10m[k],
        gust: H.wind_gusts_10m[k],
        dir: H.wind_direction_10m[k],
        rain: H.precipitation_probability[k] ?? 0,
      }));
  }, [data, day]);

  const ago = data ? Math.round((Date.now() - data.at) / 60000) : null;
  const agoText = ago == null ? "" : ago < 1 ? t.ui.justNow : ago < 60 ? t.ui.minAgo(ago) : t.ui.hAgo(Math.round(ago / 60));
  const uvToday = days[0]?.uv;
  const [copied, setCopied] = useState(false);
  /* Compartir: menú del móvil (WhatsApp, Telegram…) o, si no existe, copiar el enlace */
  const share = async () => {
    const url = `${SITE_URL}/${P.lang}`;
    const emoji = today ? ["🌬️", "⛅", "👍", "☀️"][today.level] : "";
    const text = today ? `${t.ui.shareText(today.title)} ${emoji}` : t.ui.shareTextPlain;
    if (navigator.share) {
      try {
        await navigator.share({ title: "MeteoPals", text, url });
      } catch {}
      return;
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  };
  const flag = days[0] && bathingSeason(days[0].date) ? flagLevel(days[0]) : null;

  const detail = day && dayV ? (
        <section id="detalle" className="scroll-mt-24 rounded-3xl border border-orange-400/50 bg-[#0a2a4f]/60 p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-xl font-bold">
            {dayLabel(t, sel, day.date)}
            {sel < 0 && <span className="font-normal text-sky-200"> · {t.ui.howItWas}</span>}
          </h3>
            <button onClick={() => setOpen(false)} aria-label={S2.close} title={S2.close} className="-mr-1 -mt-1 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-white/10 focus-visible:outline-3 focus-visible:outline-orange-400">
              <X width={20} height={20} aria-hidden />
            </button>
          </div>
          <p className="text-sm text-sky-200">
            {sky(t, day.code).t} · {t.ui.dominant(windName(t, day.dir).n, windName(t, day.dir).d)} · {t.ui.rainPct(r(day.rain))}
            {day.wave != null && ` · ${t.ui.wavesUpTo(num(day.wave))}`}
          </p>
          <ul className="mt-3 space-y-1 text-[15px]">
            {dayV.why.map((w) => (
              <li key={w} className="flex gap-2">
                <span aria-hidden className="mt-2 h-2 w-2 shrink-0 rounded-full" style={{ background: LEVEL[dayV.level].bg }} />
                {w}
              </li>
            ))}
          </ul>

          <div className="mt-5 rounded-3xl border border-white/10 bg-white/5 p-4">
            <div className="mb-3 flex items-center gap-2 font-semibold">
              <Wind width={18} height={18} aria-hidden /> {t.ui.hourly}
            </div>
            <div className="grid gap-2">
              {hours.map((h) => {
                const S = sky(t, h.code);
                const w = Math.min(100, (h.wind / 60) * 100);
                const g = Math.min(100, (h.gust / 60) * 100);
                const strong = h.wind >= 22 || h.gust >= 38;
                return (
                  <div key={h.h} className="grid grid-cols-[3rem_1.5rem_2.75rem_minmax(0,1fr)] items-center gap-2 text-sm">
                    <span className="text-sky-100">{h.h}</span>
                    <S.I width={18} height={18} aria-label={S.t} className="text-amber-200" />
                    <span className="font-semibold">{r(h.temp)}°</span>
                    <div className="min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1">
                          <Arrow deg={h.dir} size={14} />
                          <b>{P.windV(h.wind)}</b> {P.uLabel} <span className="text-sky-200">{t.ui.gustsShort(P.windV(h.gust))}</span>
                        </span>
                        {h.rain >= 30 && <span className="text-sky-200">{t.ui.rainH(r(h.rain))}</span>}
                      </div>
                      <div className="relative mt-1 h-2 rounded-full bg-white/10">
                        <div className="absolute inset-y-0 left-0 rounded-full bg-white/25" style={{ width: `${g}%` }} />
                        <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${w}%`, background: strong ? "#f97316" : "#7dd3fc" }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-sky-200">{t.ui.barNote(wind(22))}</p>
          </div>
        </section>
  ) : null;
  const withDetail = (node: ReactNode, i: number, key: string) => (
    <Fragment key={key}>
      {node}
      {open && i === sel && detail}
    </Fragment>
  );

  if (view === "history")
    return (
      <div>
      {data && (
        <Historico
          offset={offset}
          recent={{
            time: data.f.daily.time,
            p: data.f.daily.precipitation_sum,
            tx: data.f.daily.temperature_2m_max,
            tn: data.f.daily.temperature_2m_min,
            w: data.f.daily.wind_speed_10m_max,
            g: data.f.daily.wind_gusts_10m_max,
            d: data.f.daily.wind_direction_10m_dominant,
          }}
        />
      )}

      {/* Histórico */}
      {past.length > 0 && (
        <section className="mx-auto max-w-3xl px-4 pt-8">
          <h2 className="text-2xl font-bold">{t.ui.past}</h2>
          <p className="text-sm text-sky-200">{t.ui.pastHint(past.length)}</p>
          <div className="mt-3 grid gap-2">
            {past.slice(0, showAll ? past.length : 7).map((d, j) => {
              const i = -(j + 1);
              const v = verdict(d, fx);
              const S = sky(t, d.code);
              const active = open && i === sel;
              const strong = d.wind >= 22 || d.gust >= 38;
              return withDetail(
                <button
                  onClick={() => pick(i)}
                  aria-pressed={active}
                  className={`grid min-h-[56px] cursor-pointer grid-cols-[5.5rem_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border p-3 text-left text-sm transition hover:bg-white/15 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-400 active:scale-[.99] ${
                    active ? "border-orange-400 bg-white/15" : "border-white/10 bg-white/5"
                  }`}
                >
                  <span className="flex items-center gap-2 font-semibold">
                    <S.I width={18} height={18} aria-label={S.t} className="shrink-0 text-amber-200" />
                    {i === -1 ? t.ui.yesterday : shortDay(t, d.date)}
                  </span>
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-x-3 text-sky-100">
                      <span>
                        {r(d.tmin)}° / {r(d.tmax)}°
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Arrow deg={d.dir} size={13} />
                        {P.windV(d.wind)} · {t.ui.gustsShort(wind(d.gust))}
                      </span>
                      {d.water != null && <span>{t.ui.waterShort(r(d.water))}</span>}
                    </span>
                    <span className="relative mt-1 block h-1.5 rounded-full bg-white/10">
                      <span className="absolute inset-y-0 left-0 rounded-full bg-white/25" style={{ width: `${Math.min(100, (d.gust / 80) * 100)}%` }} />
                      <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${Math.min(100, (d.wind / 80) * 100)}%`, background: strong ? "#f97316" : "#7dd3fc" }} />
                    </span>
                  </span>
                  <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ background: LEVEL[v.level].bg, color: LEVEL[v.level].ink }}>
                    {v.title}
                  </span>
                </button>,
                i,
                d.date,
              );
            })}
          </div>
          {past.length > 7 && (
            <button
              onClick={() => setShowAll((x) => !x)}
              className="mt-3 min-h-11 w-full cursor-pointer rounded-2xl border border-white/15 bg-white/10 px-4 font-semibold transition hover:bg-white/15 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-400 active:scale-[.99]"
            >
              {showAll ? t.ui.showWeek : t.ui.showAll(past.length)}
            </button>
          )}
        </section>
      )}

        {!data && <p className="mx-auto max-w-3xl px-4 pt-8 text-sky-200">{t.ui.loading}</p>}
      </div>
    );

  return (
    <div>
      {/* Cabecera con escena */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#1d5fa8] via-[#1b6fb3] to-[#0a2a4f]" style={{ paddingTop: "env(safe-area-inset-top)" }}>
        <HeroPhoto alt={t.meta.photoAlt} />
        <div className="relative mx-auto max-w-3xl px-4 pb-6 pt-4">
          <Header />
          <div className="mt-6 flex items-start justify-between gap-3">
            <div>
              <h1 className="text-[2.1rem] font-extrabold leading-[1.05] tracking-tight drop-shadow sm:text-5xl">{t.ui.h1}</h1>
              <p className="mt-1.5 text-sm text-sky-50 drop-shadow">
                {cur ? `${sky(t, cur.weather_code).t} · ${t.ui.updated(agoText)}` : t.ui.loading}
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                onClick={share}
                aria-label={t.ui.share}
                title={t.ui.share}
                className="flex h-11 cursor-pointer items-center gap-1.5 rounded-full bg-white/20 px-3.5 text-sm font-semibold backdrop-blur-md transition hover:bg-white/30 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-400 active:scale-95"
              >
                <Share2 width={18} height={18} aria-hidden />
                <span className="hidden min-[380px]:inline">{t.ui.share}</span>
              </button>
              <button
                onClick={load}
                disabled={loading}
                aria-label={t.ui.refresh}
                title={t.ui.refresh}
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/20 backdrop-blur-md transition hover:bg-white/30 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-400 active:scale-95 disabled:opacity-60"
              >
                <RefreshCw width={20} height={20} className={loading ? "animate-spin" : ""} />
              </button>
            </div>
          </div>

          {ready && <OfficialAlerts warnings={warnings} />}

          {ready && today && (
            <div
              className="mt-5 rounded-3xl p-5 shadow-lg"
              style={{ background: LEVEL[today.level].bg, color: LEVEL[today.level].ink }}
              aria-live="polite"
            >
              <div className="text-sm font-semibold">{t.ui.todayAtBeach}</div>
              <div className="text-4xl font-extrabold leading-tight">{today.title}</div>
              <ul className="mt-2 space-y-1 text-[15px]">
                {today.why.slice(0, 3).map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {copied && (
            <div role="status" className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#0a2a4f] shadow-2xl">
              {t.ui.copied}
            </div>
          )}

          {ready && officialBeaches && officialBeaches.length > 0 && <OfficialFlags beaches={officialBeaches} />}
          {ready && flag != null && !officialBeaches?.length && (
            <div className="mt-3 flex items-start gap-3 rounded-3xl border border-white/15 bg-[#0a2a4f]/60 p-4 backdrop-blur-md" aria-live="polite">
              <svg width="34" height="40" viewBox="0 0 34 40" aria-hidden className="shrink-0">
                <rect x="2" y="2" width="3" height="36" rx="1.5" fill="#e2e8f0" />
                <path d="M5 4 H32 L27 12 L32 20 H5 Z" fill={FLAG[flag]} />
              </svg>
              <div className="min-w-0">
                <div className="text-sm text-sky-100">{t.ui.flagTitle}</div>
                <div className="text-xl font-bold" style={{ color: FLAG[flag] }}>{t.ui.flagNames[flag]}</div>
                <div className="text-sm">{t.ui.flagWhy[flag]}</div>
                <p className="mt-1 text-xs text-sky-200">{t.ui.flagNote}</p>
              </div>
            </div>
          )}

          {ready && cur && (
            <div className="mt-4 grid grid-cols-1 items-center gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
              <div className="rounded-3xl border border-white/15 bg-[#0a2a4f]/55 p-4 backdrop-blur-md">
                <Compass deg={cur.wind_direction_10m} speed={cur.wind_speed_10m} />
                <div className="mt-3 text-center">
                  <div className="text-xl font-bold">{windName(t, cur.wind_direction_10m).n}</div>
                  <div className="text-sm text-sky-100">
                    {windWord(t, cur.wind_speed_10m)}, {windName(t, cur.wind_direction_10m).d} · {t.ui.gustsOf(wind(cur.wind_gusts_10m))}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Stat I={Thermometer} label={t.ui.air} value={`${r(cur.temperature_2m)}°`} sub={t.ui.feels(r(cur.apparent_temperature))} />
                <Stat I={Droplets} label={t.ui.water} value={water == null ? "–" : `${num(water)}°`} sub={`${t.ui.seaTemp} ›`} href={`/${P.lang}/sea-temperature`} />
                <Stat I={Waves} label={t.ui.waves} value={waveNow == null ? "–" : `${num(waveNow)} m`} sub={wavePer != null ? `${t.ui.heightNow} · ${O.wavePeriod(num(wavePer, 0))}` : t.ui.heightNow} />
                <Stat I={Sun} label={t.ui.uv} value={r(uvToday)} sub={uvToday == null ? undefined : t.ui.uvLevels[uvLevel(uvToday)]} />
                <Stat I={Sunrise} label={t.ui.sun} value={days[0]?.sunrise ?? "–"} sub={days[0]?.sunset ? t.ui.sunset(days[0].sunset) : undefined} />
                <Stat I={Umbrella} label={t.ui.rainToday} value={days[0] ? `${r(days[0].rain)}%` : "–"} sub={`${RADAR[P.lang].nav} ›`} href={`/${P.lang}/radar`} />
              </div>
            </div>
          )}

          {ready && next24.length > 0 && (
            <div className="mt-4 rounded-3xl border border-white/15 bg-[#0a2a4f]/55 py-3 backdrop-blur-md">
              <div className="flex items-baseline justify-between gap-2 px-4">
                <h2 className="text-sm font-semibold text-sky-100">{O.next24.title}</h2>
                <span className="text-[11px] text-sky-300">{O.next24.hint}</span>
              </div>
              <ol className="mt-2 flex snap-x gap-1 overflow-x-auto px-3 pb-1 [scrollbar-width:none]">
                {next24.map((h) => {
                  const S = sky(t, h.code);
                  return (
                    <li key={h.time} className="flex w-[58px] shrink-0 snap-start flex-col items-center gap-1 rounded-2xl bg-white/5 py-2 text-center">
                      <span className="text-[11px] text-sky-200">{h.time.slice(11, 16)}</span>
                      <S.I width={20} height={20} aria-label={S.t} className="text-amber-200" />
                      <span className="text-sm font-bold">{r(h.temp)}°</span>
                      <span className="flex items-center gap-0.5 text-[11px] text-sky-100">
                        <Arrow deg={h.dir} size={11} />
                        {P.windV(h.wind)}
                      </span>
                      {h.wave != null && <span className="text-[11px] text-sky-300">{num(h.wave)} m</span>}
                    </li>
                  );
                })}
              </ol>
            </div>
          )}

          {ready && kite && (
            <a
              href={`/${P.lang}/kitesurf-windsurf`}
              className="mt-4 flex min-h-[64px] items-center gap-3 rounded-3xl border border-white/15 bg-[#0a2a4f]/55 p-4 backdrop-blur-md transition hover:bg-[#0a2a4f]/75 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
            >
              <Wind width={28} height={28} aria-hidden className="shrink-0 text-sky-300" />
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{S2.kiteTitle}</span>
                <span className="block text-sm">{kite.best ? S2.kiteBest(kite.best) : S2.kiteNone}</span>
                {kite.now && (
                  <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-sky-200">
                    {S2.kiteNow}: {wind(kite.now.kmh)}
                    <span className="rounded-full px-2 py-0.5 text-xs font-bold text-[#0a2a4f]" style={{ background: VERDICT_COLORS[kite.now.v] }}>
                      {NAUTIC[P.lang].live.verdicts[kite.now.v]}
                    </span>
                  </span>
                )}
              </span>
              <ChevronRight width={22} height={22} aria-hidden className="shrink-0 text-amber-300" />
            </a>
          )}

          {err && (
            <div className="mt-4 rounded-2xl bg-[#3b0a14]/80 p-4 text-sm" role="alert">
              {t.ui.error} {data && t.ui.errorCached}
            </div>
          )}
          {!ready && (loading || !!data) && (
            /* Mismo alto que el contenido real (veredicto, brújula, fichas y 24 horas) */
            <div className="mt-5 grid gap-4" aria-hidden>
              <div className="h-[200px] animate-pulse rounded-3xl bg-white/15" />
              <div className="h-[360px] animate-pulse rounded-3xl bg-white/10" />
              <div className="h-[400px] animate-pulse rounded-3xl bg-white/10" />
              <div className="h-[190px] animate-pulse rounded-3xl bg-white/10" />
            </div>
          )}
        </div>
      </section>

      {/* Previsión */}
      {days.length > 0 && (
        <section className="mx-auto max-w-3xl px-4 pt-6">
          <h2 className="text-2xl font-bold">{t.ui.forecast}</h2>
          <p className="text-sm text-sky-200">{t.ui.forecastHint}</p>
          <div className="mt-3 grid gap-2">
            {days.slice(0, 7).map((d, i) => withDetail(renderDay(d, i), i, d.date))}
          </div>
          {days.length > 7 && (
            <>
              <button
                onClick={() => setShowTrend((x) => !x)}
                aria-expanded={showTrend}
                className="mt-3 min-h-11 w-full cursor-pointer rounded-2xl border border-white/15 bg-white/10 px-4 font-semibold transition hover:bg-white/15 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-400 active:scale-[.99]"
              >
                {showTrend ? S2.trendHide : S2.trendShow}
              </button>
              {showTrend && (
                <>
                  <h3 className="mt-6 text-lg font-bold">{t.ui.trendTitle}</h3>
                  <p className="text-sm text-sky-200">{t.ui.trendHint}</p>
                  <div className="mt-3 grid gap-2 opacity-90">{days.slice(7).map((d, k) => withDetail(renderDay(d, k + 7), k + 7, d.date))}</div>
                </>
              )}
            </>
          )}
        </section>
      )}

      {/* Radar en la portada */}
      {ready && (
        <section className="mx-auto max-w-3xl px-4 pt-8">
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <CloudRain width={24} height={24} aria-hidden className="text-sky-300" /> {S2.radarTitle}
          </h2>
          <p className="text-sm text-sky-200">{S2.radarHint}</p>
          <div className="mt-3">
            <RadarMap compact />
          </div>
          <a
            href={`/${P.lang}/radar`}
            className="mt-3 flex min-h-11 items-center justify-center gap-1 rounded-2xl border border-white/15 bg-white/10 px-4 font-semibold transition hover:bg-white/15 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
          >
            {S2.radarOpen} <ChevronRight width={18} height={18} aria-hidden />
          </a>
        </section>
      )}

      {/* Más información: páginas propias */}
      <section className="mx-auto max-w-3xl px-4 pt-8">
        <h2 className="text-2xl font-bold">{S2.moreTitle}</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {[
            { href: `/${P.lang}/sea-temperature`, I: Droplets, title: t.sea.nav, sub: S2.seaSub },
            { href: `/${P.lang}/beach`, I: MapPin, title: S2.beach.nav, sub: S2.beach.sub },
            { href: `/${P.lang}/weather-history`, I: BarChart3, title: S2.history.nav, sub: S2.history.sub },
          ].map(({ href, I, title, sub }) => (
            <a
              key={href}
              href={href}
              className="flex min-h-[72px] items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:bg-white/10 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
            >
              <I width={24} height={24} aria-hidden className="shrink-0 text-sky-300" />
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{title}</span>
                <span className="block text-sm text-sky-200">{sub}</span>
              </span>
              <ChevronRight width={20} height={20} aria-hidden className="shrink-0 text-amber-300" />
            </a>
          ))}
        </div>
      </section>

    </div>
  );
}
