"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowUp,
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Droplets,
  RefreshCw,
  Snowflake,
  Sun,
  Thermometer,
  Waves,
  Wind,
  type LucideIcon,
} from "lucide-react";
import Historico from "@/components/historico";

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
  current?: { sea_surface_temperature: number | null; wave_height: number | null };
  hourly: { time: string[]; sea_surface_temperature: (number | null)[]; wave_height: (number | null)[] };
  daily: { time: string[]; wave_height_max: (number | null)[] };
};

type Data = { f: Forecast; m: Marine | null; at: number };

/* ---------- utilidades ---------- */

const WINDS = [
  { n: "Tramontana", d: "del norte" },
  { n: "Gregal", d: "del nordeste" },
  { n: "Levante", d: "del este" },
  { n: "Siroco", d: "del sudeste" },
  { n: "Migjorn", d: "del sur" },
  { n: "Garbí", d: "del suroeste" },
  { n: "Poniente", d: "del oeste" },
  { n: "Mistral", d: "del noroeste" },
];
const windName = (deg: number) => WINDS[Math.round((((deg % 360) + 360) % 360) / 45) % 8];

function windWord(kmh: number) {
  if (kmh < 6) return "Calma";
  if (kmh < 12) return "Brisa suave";
  if (kmh < 20) return "Brisa";
  if (kmh < 29) return "Viento moderado";
  if (kmh < 39) return "Viento fuerte";
  if (kmh < 50) return "Muy fuerte";
  return "Temporal";
}

function sky(code: number): { t: string; I: LucideIcon } {
  if (code === 0) return { t: "Despejado", I: Sun };
  if (code <= 2) return { t: "Algunas nubes", I: CloudSun };
  if (code === 3) return { t: "Cubierto", I: Cloud };
  if (code === 45 || code === 48) return { t: "Niebla", I: CloudFog };
  if (code >= 51 && code <= 57) return { t: "Llovizna", I: CloudDrizzle };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { t: "Lluvia", I: CloudRain };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { t: "Nieve", I: Snowflake };
  if (code >= 95) return { t: "Tormenta", I: CloudLightning };
  return { t: "Variable", I: CloudSun };
}

const r = (n: number | null | undefined) => (n == null || Number.isNaN(n) ? "–" : Math.round(n).toString());
const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parseDay = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
};
const fmtDay = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long" });
const fmtShort = new Intl.DateTimeFormat("es-ES", { weekday: "short", day: "numeric" });

function dayLabel(i: number, date: string) {
  if (i === -1) return "Ayer";
  if (i === 0) return "Hoy";
  if (i === 1) return "Mañana";
  if (i === 2) return "Pasado mañana";
  const s = fmtDay.format(parseDay(date));
  return s.charAt(0).toUpperCase() + s.slice(1);
}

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
    water,
    wave,
  };
}
type Day = ReturnType<typeof summarize>;

type Verdict = { level: 0 | 1 | 2 | 3; title: string; why: string[] };
function verdict(s: Day): Verdict {
  const bad: string[] = [];
  const meh: string[] = [];
  const good: string[] = [];
  if (s.wind >= 35 || s.gust >= 55) bad.push(`Viento muy fuerte: ${r(s.wind)} km/h con rachas de ${r(s.gust)}`);
  else if (s.wind >= 22 || s.gust >= 38) meh.push(`Ventoso: ${r(s.wind)} km/h, rachas de ${r(s.gust)}. Volará la arena y la sombrilla`);
  else good.push(s.wind < 12 ? "Casi sin viento" : `Brisa agradable de ${r(s.wind)} km/h`);
  if (s.rain >= 60) bad.push(`Probabilidad de lluvia alta (${r(s.rain)}%)`);
  else if (s.rain >= 30) meh.push(`Puede llover (${r(s.rain)}%)`);
  if (s.wave != null && s.wave >= 1.5) bad.push(`Mar movida: olas de hasta ${s.wave.toFixed(1)} m`);
  else if (s.wave != null && s.wave >= 0.8) meh.push(`Algo de oleaje: hasta ${s.wave.toFixed(1)} m`);
  else if (s.wave != null) good.push("Mar tranquila");
  if (s.tmax < 16) meh.push(`Fresco: máxima de ${r(s.tmax)} °C. Para pasear, no para tomar el sol`);
  else if (s.tmax >= 24) good.push(`Calor de playa: ${r(s.tmax)} °C`);
  if (s.water != null && s.water < 18) meh.push(`Agua fría para bañarse (${r(s.water)} °C)`);
  else if (s.water != null && s.water >= 22) good.push(`Agua buena: ${r(s.water)} °C`);
  if (bad.length) return { level: 0, title: "Mejor otro día", why: [...bad, ...meh] };
  if (meh.length >= 2) return { level: 1, title: "Regular", why: meh };
  if (meh.length === 1) return { level: 2, title: "Se puede ir", why: [...meh, ...good] };
  return { level: 3, title: "Día de playa", why: good };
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
  const w = windName(deg);
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[220px]">
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" aria-hidden>
        <circle cx="100" cy="100" r="92" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.35)" strokeWidth="1.5" />
        {Array.from({ length: 36 }, (_, i) => (
          <line key={i} x1="100" y1="10" x2="100" y2={i % 9 === 0 ? 22 : 16} stroke="rgba(255,255,255,.5)" strokeWidth={i % 9 === 0 ? 2 : 1} transform={`rotate(${i * 10} 100 100)`} />
        ))}
        {["N", "E", "S", "O"].map((l, i) => (
          <text key={l} x="100" y="40" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="700" transform={`rotate(${i * 90} 100 100)`}>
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
        <span className="text-3xl font-bold leading-none">{r(speed)}</span>
        <span className="text-xs text-sky-100">km/h</span>
      </div>
      <p className="sr-only">
        {w.n}, viento {w.d}
      </p>
    </div>
  );
}

function Scene() {
  return (
    <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d5fa8" />
          <stop offset="1" stopColor="#7cc0ea" />
        </linearGradient>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b6fb3" />
          <stop offset="1" stopColor="#0a2a4f" />
        </linearGradient>
      </defs>
      <rect width="400" height="220" fill="url(#sky)" />
      <circle cx="318" cy="62" r="26" fill="#fde68a" />
      <circle cx="318" cy="62" r="40" fill="#fde68a" opacity=".18" />
      {/* Illes Medes al fondo */}
      <path d="M40 132 Q58 112 78 122 Q88 116 100 132 Z" fill="#3f6f8f" />
      <path d="M108 132 Q116 124 126 132 Z" fill="#4d7d9b" />
      <rect y="131" width="400" height="89" fill="url(#sea)" />
      <path d="M0 150 Q25 145 50 150 T100 150 T150 150 T200 150 T250 150 T300 150 T350 150 T400 150" stroke="rgba(255,255,255,.35)" fill="none" strokeWidth="2" />
      <path d="M0 172 Q25 166 50 172 T100 172 T150 172 T200 172 T250 172 T300 172 T350 172 T400 172" stroke="rgba(255,255,255,.22)" fill="none" strokeWidth="2" />
      <path d="M0 205 Q120 186 230 198 T400 192 L400 220 L0 220 Z" fill="#e9cf9c" />
      <path d="M0 212 Q140 198 260 206 T400 202 L400 220 L0 220 Z" fill="#d9b97f" />
    </svg>
  );
}

function Stat({ I, label, value, sub }: { I: LucideIcon; label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-3xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
      <div className="flex items-center gap-2 text-sm text-sky-100">
        <I width={16} height={16} aria-hidden />
        {label}
      </div>
      <div className="mt-1 text-3xl font-bold leading-tight">{value}</div>
      {sub && <div className="text-sm text-sky-100">{sub}</div>}
    </div>
  );
}

/* ---------- lluvia ---------- */

const fmtMonth = new Intl.DateTimeFormat("es-ES", { month: "short" });
const fmtMonthLong = new Intl.DateTimeFormat("es-ES", { month: "long", year: "numeric" });
const fmtDM = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short" });
const ym = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
const mm = (v: number) => (v < 10 ? v.toFixed(1) : Math.round(v).toString()).replace(".", ",");

/* ---------- página ---------- */

export default function Page() {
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
      setErr("No he podido actualizar los datos. Revisa tu conexión y vuelve a intentarlo.");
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
  const pick = (i: number) => {
    setSel(i);
    setTimeout(() => document.getElementById("detalle")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };

  const cur = data?.f.current;
  const water = data?.m?.current?.sea_surface_temperature ?? days[0]?.water ?? null;
  const waveNow = data?.m?.current?.wave_height ?? null;
  const today = days[0] ? verdict(days[0]) : null;
  const day = all[Math.min(Math.max(offset + sel, 0), Math.max(all.length - 1, 0))];
  const dayV = day ? verdict(day) : null;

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
  const agoText = ago == null ? "" : ago < 1 ? "ahora mismo" : ago < 60 ? `hace ${ago} min` : `hace ${Math.round(ago / 60)} h`;

  return (
    <main className="min-h-dvh pb-24" style={{ paddingBottom: "max(6rem, env(safe-area-inset-bottom))" }}>
      {/* Cabecera con escena */}
      <section className="relative overflow-hidden" style={{ paddingTop: "env(safe-area-inset-top)" }}>
        <Scene />
        <div className="relative mx-auto max-w-3xl px-4 pb-6 pt-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-4xl font-extrabold leading-none tracking-tight drop-shadow sm:text-5xl">Platja de Pals</h1>
              <p className="mt-1 text-sm text-sky-50 drop-shadow">
                {cur ? `${sky(cur.weather_code).t} · actualizado ${agoText}` : "Cargando el tiempo…"}
              </p>
            </div>
            <button
              onClick={load}
              disabled={loading}
              aria-label="Actualizar"
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/20 backdrop-blur-md transition hover:bg-white/30 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-400 active:scale-95 disabled:opacity-60"
            >
              <RefreshCw width={20} height={20} className={loading ? "animate-spin" : ""} />
            </button>
          </div>

          {today && (
            <div
              className="mt-5 rounded-3xl p-5 shadow-lg"
              style={{ background: LEVEL[today.level].bg, color: LEVEL[today.level].ink }}
              aria-live="polite"
            >
              <div className="text-sm font-semibold">Hoy en la playa</div>
              <div className="text-4xl font-extrabold leading-tight">{today.title}</div>
              <ul className="mt-2 space-y-1 text-[15px]">
                {today.why.slice(0, 3).map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {cur && (
            <div className="mt-4 grid grid-cols-1 items-center gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
              <div className="rounded-3xl border border-white/15 bg-[#0a2a4f]/55 p-4 backdrop-blur-md">
                <Compass deg={cur.wind_direction_10m} speed={cur.wind_speed_10m} />
                <div className="mt-3 text-center">
                  <div className="text-xl font-bold">{windName(cur.wind_direction_10m).n}</div>
                  <div className="text-sm text-sky-100">
                    {windWord(cur.wind_speed_10m)}, {windName(cur.wind_direction_10m).d} · rachas de {r(cur.wind_gusts_10m)} km/h
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Stat I={Thermometer} label="Aire" value={`${r(cur.temperature_2m)}°`} sub={`Sensación ${r(cur.apparent_temperature)}°`} />
                <Stat I={Droplets} label="Agua" value={water == null ? "–" : `${water.toFixed(1)}°`} sub="Temperatura del mar" />
                <Stat I={Waves} label="Olas" value={waveNow == null ? "–" : `${waveNow.toFixed(1)} m`} sub="Altura ahora" />
                <Stat I={Sun} label="UV máx. hoy" value={r(days[0]?.uv)} sub={days[0] && days[0].uv != null && days[0].uv >= 6 ? "Protégete bien" : "Moderado o bajo"} />
              </div>
            </div>
          )}

          {err && (
            <div className="mt-4 rounded-2xl bg-[#3b0a14]/80 p-4 text-sm" role="alert">
              {err} {data && "Te muestro los últimos datos guardados."}
            </div>
          )}
          {!data && loading && (
            <div className="mt-6 grid gap-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-24 animate-pulse rounded-3xl bg-white/15" />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Previsión */}
      {days.length > 0 && (
        <section className="mx-auto max-w-3xl px-4 pt-6">
          <h2 className="text-2xl font-bold">Previsión</h2>
          <p className="text-sm text-sky-200">Toca un día para ver el viento hora a hora.</p>
          <div className="mt-3 grid gap-2">
            {days.map((d, i) => {
              const v = verdict(d);
              const S = sky(d.code);
              const active = i === sel;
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
                        {i <= 2 ? dayLabel(i, d.date) : fmtShort.format(parseDay(d.date))}
                        {i === 3 && <span className="font-normal text-sky-200"> · en 3 días</span>}
                        {i === 7 && <span className="font-normal text-sky-200"> · en una semana</span>}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 text-sm text-sky-100">
                        <span>
                          {r(d.tmin)}° / {r(d.tmax)}°
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Arrow deg={d.dir} size={14} />
                          {r(d.wind)} km/h · rachas {r(d.gust)}
                        </span>
                        {d.water != null && <span>agua {r(d.water)}°</span>}
                      </div>
                    </div>
                  </div>
                  <span className="rounded-full px-3 py-1 text-sm font-semibold" style={{ background: LEVEL[v.level].bg, color: LEVEL[v.level].ink }}>
                    {v.title}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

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
          <h2 className="text-2xl font-bold">Días pasados</h2>
          <p className="text-sm text-sky-200">Cómo fueron los últimos {past.length} días en Pals. Toca uno para ver su viento hora a hora.</p>
          <div className="mt-3 grid gap-2">
            {past.slice(0, showAll ? past.length : 7).map((d, j) => {
              const i = -(j + 1);
              const v = verdict(d);
              const S = sky(d.code);
              const active = i === sel;
              const strong = d.wind >= 22 || d.gust >= 38;
              return (
                <button
                  key={d.date}
                  onClick={() => pick(i)}
                  aria-pressed={active}
                  className={`grid min-h-[56px] cursor-pointer grid-cols-[5.5rem_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border p-3 text-left text-sm transition hover:bg-white/15 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-400 active:scale-[.99] ${
                    active ? "border-orange-400 bg-white/15" : "border-white/10 bg-white/5"
                  }`}
                >
                  <span className="flex items-center gap-2 font-semibold">
                    <S.I width={18} height={18} aria-label={S.t} className="shrink-0 text-amber-200" />
                    {i === -1 ? "Ayer" : fmtShort.format(parseDay(d.date))}
                  </span>
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-x-3 text-sky-100">
                      <span>
                        {r(d.tmin)}° / {r(d.tmax)}°
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Arrow deg={d.dir} size={13} />
                        {r(d.wind)} · rachas {r(d.gust)} km/h
                      </span>
                      {d.water != null && <span>agua {r(d.water)}°</span>}
                    </span>
                    <span className="relative mt-1 block h-1.5 rounded-full bg-white/10">
                      <span className="absolute inset-y-0 left-0 rounded-full bg-white/25" style={{ width: `${Math.min(100, (d.gust / 80) * 100)}%` }} />
                      <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${Math.min(100, (d.wind / 80) * 100)}%`, background: strong ? "#f97316" : "#7dd3fc" }} />
                    </span>
                  </span>
                  <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ background: LEVEL[v.level].bg, color: LEVEL[v.level].ink }}>
                    {v.title}
                  </span>
                </button>
              );
            })}
          </div>
          {past.length > 7 && (
            <button
              onClick={() => setShowAll((x) => !x)}
              className="mt-3 min-h-11 w-full cursor-pointer rounded-2xl border border-white/15 bg-white/10 px-4 font-semibold transition hover:bg-white/15 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-400 active:scale-[.99]"
            >
              {showAll ? "Ver solo la última semana" : `Ver los ${past.length} días`}
            </button>
          )}
        </section>
      )}

      {/* Detalle del día elegido */}
      {day && dayV && (
        <section id="detalle" className="mx-auto max-w-3xl scroll-mt-4 px-4 pt-8">
          <h2 className="text-2xl font-bold">
            {dayLabel(sel, day.date)}
            {sel < 0 && <span className="font-normal text-sky-200"> · cómo fue</span>}
          </h2>
          <p className="text-sm text-sky-200">
            {sky(day.code).t} · viento dominante: {windName(day.dir).n} ({windName(day.dir).d}) · lluvia {r(day.rain)}%
            {day.wave != null && ` · olas hasta ${day.wave.toFixed(1)} m`}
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
              <Wind width={18} height={18} aria-hidden /> Viento hora a hora
            </div>
            <div className="grid gap-2">
              {hours.map((h) => {
                const S = sky(h.code);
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
                          <b>{r(h.wind)}</b> km/h <span className="text-sky-200">rachas {r(h.gust)}</span>
                        </span>
                        {h.rain >= 30 && <span className="text-sky-200">{r(h.rain)}% lluvia</span>}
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
            <p className="mt-3 text-xs text-sky-200">Barra de color: viento medio. Barra clara: rachas. Naranja a partir de 22 km/h.</p>
          </div>
        </section>
      )}

      <footer className="mx-auto grid max-w-3xl gap-2 px-4 pt-10 text-xs text-sky-200">
        <p className="text-sm font-semibold text-white">Previsión orientativa. En la playa, respeta siempre las banderas y las indicaciones de los socorristas.</p>
        <p>
          Datos meteorológicos de{" "}
          <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">
            Open-Meteo.com
          </a>{" "}
          (licencia{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">
            CC BY 4.0
          </a>
          ), previsión y modelo marino para la playa de Pals. La temperatura del agua es la de la superficie del mar mar adentro; junto a la orilla puede variar un poco.
        </p>
      </footer>
    </main>
  );
}
