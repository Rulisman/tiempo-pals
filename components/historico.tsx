"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { CloudRain, History, Thermometer, Wind, type LucideIcon } from "lucide-react";

const KEY = "pals-historico-v1";

type Day = { p: number; tx: number; tn: number; w: number; g: number; d: number };
type K = keyof Day;
const COLS: K[] = ["p", "tx", "tn", "w", "g", "d"];
const API: Record<K, string> = {
  p: "precipitation_sum",
  tx: "temperature_2m_max",
  tn: "temperature_2m_min",
  w: "wind_speed_10m_max",
  g: "wind_gusts_10m_max",
  d: "wind_direction_10m_dominant",
};

export type Recent = { time: string[] } & Record<K, (number | null)[] | undefined>;
type Cache = { start: string; time: string[]; cols: Record<K, (number | null)[]> };

/* ---------- utilidades ---------- */

const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const ym = (d: Date) => ymd(d).slice(0, 7);
const parseDay = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
};
const fDay = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long" });
const fDM = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short" });
const fMon = new Intl.DateTimeFormat("es-ES", { month: "short" });
const fMonLong = new Intl.DateTimeFormat("es-ES", { month: "long", year: "numeric" });
const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase());
const dm = (t: string) => fDM.format(parseDay(t));
const day = (t: string) => cap(fDay.format(parseDay(t)));
const mon = (d: Date) => fMon.format(d).replace(".", "").slice(0, 3);
const n1 = (v: number) => v.toFixed(1).replace(".", ",");
const mm = (v: number) => (v < 10 ? v.toFixed(1) : Math.round(v).toString()).replace(".", ",");
const pct = (a: number, b: number) => `${a >= b ? "+" : "−"}${Math.abs(Math.round(((a - b) / b) * 100))}%`;
const delta = (a: number, b: number) => `${a >= b ? "+" : "−"}${n1(Math.abs(a - b))}°`;
const SECT = [
  { n: "Tramontana", d: "del norte" },
  { n: "Gregal", d: "del nordeste" },
  { n: "Levante", d: "del este" },
  { n: "Siroco", d: "del sudeste" },
  { n: "Migjorn", d: "del sur" },
  { n: "Garbí", d: "del suroeste" },
  { n: "Poniente", d: "del oeste" },
  { n: "Mistral", d: "del noroeste" },
];
const sector = (deg: number) => Math.round((((deg % 360) + 360) % 360) / 45) % 8;
/* Día ventoso en el histórico: rachas de 50 km/h o más */
const GUST = 50;
const windy = (x: Day) => x.g >= GUST;

type Stat = {
  n: number; p: number; tx: number; tn: number;
  hi: number; hiT: string; lo: number; loT: string;
  w: number; windy: number; gmax: number; gmaxT: string; dom: number;
};
function stat(days: [string, Day][]): Stat {
  const s: Stat = { n: 0, p: 0, tx: 0, tn: 0, hi: -99, hiT: "", lo: 99, loT: "", w: 0, windy: 0, gmax: 0, gmaxT: "", dom: 0 };
  const sec = [0, 0, 0, 0, 0, 0, 0, 0];
  for (const [t, x] of days) {
    s.n++;
    s.p += x.p;
    s.tx += x.tx;
    s.tn += x.tn;
    s.w += x.w;
    if (windy(x)) s.windy++;
    if (x.tx > s.hi) { s.hi = x.tx; s.hiT = t; }
    if (x.tn < s.lo) { s.lo = x.tn; s.loT = t; }
    if (x.g > s.gmax) { s.gmax = x.g; s.gmaxT = t; }
    sec[sector(x.d)]++;
  }
  if (s.n) { s.tx /= s.n; s.tn /= s.n; s.w /= s.n; }
  s.dom = sec.indexOf(Math.max(...sec));
  return s;
}
const mean = (s: { tx: number; tn: number }) => (s.tx + s.tn) / 2;
function avgStat(list: (Stat | undefined)[]) {
  const v = list.filter((s): s is Stat => !!s && s.n > 0);
  if (!v.length) return null;
  const f = (k: "p" | "tx" | "tn" | "windy" | "w") => v.reduce((a, s) => a + s[k], 0) / v.length;
  return { p: f("p"), tx: f("tx"), tn: f("tn"), windy: f("windy"), w: f("w") };
}
const argmax = <T,>(a: T[], f: (x: T) => number) => a.reduce<T | null>((b, x) => (b === null || f(x) > f(b) ? x : b), null);

const RAIN = "#7dd3fc";
const TEMP = "#fdba74";
const STRONG = "#f97316";
const stripe = (c: string) => `repeating-linear-gradient(45deg,${c} 0 4px,${c}99 4px 8px)`;

/* ---------- gráfico de barras ---------- */

type Bar = { key: string; lo: number; hi: number | null; cLo?: number | null; cHi?: number | null; ghost?: number | null; top: string; color: string; striped?: boolean };

function Chart({ bars, min, max, line, hot, setHot, aria, gap, lineColor }: {
  bars: Bar[]; min: number; max: number; line?: number | null; hot: number | null;
  setHot: (i: number | null) => void; aria: string; gap: string; lineColor?: string;
}) {
  const P = (v: number) => Math.max(0, Math.min(100, ((v - min) / (max - min)) * 100));
  const scrub = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setHot(Math.max(0, Math.min(bars.length - 1, Math.floor(((e.clientX - r.left) / r.width) * bars.length))));
  };
  return (
    <div
      className={`relative mt-2 flex h-48 touch-none items-stretch border-b border-white/20 ${gap}`}
      onPointerDown={scrub}
      onPointerMove={(e) => (e.buttons || e.pointerType === "mouse" ? scrub(e) : undefined)}
      onPointerLeave={() => setHot(null)}
      role="img"
      aria-label={aria}
    >
      {line != null && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[14px] z-10">
          <div className="absolute inset-x-0 border-t-2 border-dashed" style={{ bottom: `${P(line)}%`, borderColor: lineColor ?? STRONG }} />
        </div>
      )}
      {bars.map((b, i) => {
        const hasC = b.cHi != null;
        const x = hasC ? { left: "46%", width: "46%" } : { left: "15%", width: "70%" };
        const lo = P(b.lo);
        return (
          <div key={b.key} className="flex h-full min-w-0 flex-1 flex-col">
            <span className="block h-[14px] truncate text-center text-[11px] leading-none text-sky-100">{b.top}</span>
            <div className="relative w-full flex-1">
              {hasC && (
                <div className="absolute rounded-sm bg-white/25" style={{ left: "8%", width: "34%", bottom: `${P(b.cLo ?? min)}%`, height: `${P(b.cHi!) - P(b.cLo ?? min)}%` }} />
              )}
              {b.ghost != null && (
                <div className="absolute rounded-t-sm bg-white/20" style={{ ...x, bottom: `${lo}%`, height: `${P(b.ghost) - lo}%` }} />
              )}
              {b.hi != null && (
                <div
                  className="absolute rounded-sm"
                  style={{
                    ...x,
                    bottom: `${lo}%`,
                    height: `${P(b.hi) - lo}%`,
                    minHeight: b.hi - b.lo > 0.05 ? 3 : 0,
                    background: hot === i ? "#ffffff" : b.striped ? stripe(b.color) : b.color,
                  }}
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Key({ c, dashed, children }: { c: string; dashed?: boolean; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1">
      {dashed ? (
        <i className="inline-block h-0 w-4 border-t-2 border-dashed" style={{ borderColor: c }} />
      ) : (
        <i className="inline-block h-3 w-3 rounded-sm" style={{ background: c }} />
      )}
      {children}
    </span>
  );
}

/* ---------- sección ---------- */

type Metric = "lluvia" | "temp" | "viento";
type Mode = "mes" | "meses" | "anos";
type View = {
  stats: { big: string; small: string; accent?: boolean }[];
  bars: Bar[];
  min: number;
  max: number;
  line?: number | null;
  labels: string[] | null;
  ends?: string[];
  gap: string;
  hover: (i: number) => ReactNode;
  prompt: string;
  legend: ReactNode;
  aria: string;
};

const METRICS: { id: Metric; label: string; I: LucideIcon }[] = [
  { id: "lluvia", label: "Lluvia", I: CloudRain },
  { id: "temp", label: "Temperatura", I: Thermometer },
  { id: "viento", label: "Viento", I: Wind },
];

export default function Historico({ recent, offset }: { recent: Recent; offset: number }) {
  const [arch, setArch] = useState<Cache | null>(null);
  const [err, setErr] = useState(false);
  const [metric, setMetric] = useState<Metric>("lluvia");
  const [mode, setMode] = useState<Mode>("mes");
  const [period, setPeriod] = useState("12");
  const [hot, setHot] = useState<number | null>(null);

  useEffect(() => {
    let dead = false;
    const now = new Date();
    const start = `${now.getFullYear() - 5}-01-01`;
    const end = ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
    try {
      const c = localStorage.getItem(KEY);
      if (c) {
        const o = JSON.parse(c) as Cache;
        if (o.start === start) setArch(o);
      }
    } catch {}
    fetch(`/api/tiempo/archive?start=${start}&end=${end}`)
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<{ daily: Record<string, (number | null)[]> & { time: string[] } }>;
      })
      .then((j) => {
        const cols = {} as Record<K, (number | null)[]>;
        for (const k of COLS) cols[k] = j.daily[API[k]] ?? [];
        const c: Cache = { start, time: j.daily.time, cols };
        if (!dead) {
          setArch(c);
          setErr(false);
        }
        try {
          localStorage.setItem(KEY, JSON.stringify(c));
        } catch {}
      })
      .catch(() => {
        if (!dead) setErr(true);
      });
    return () => {
      dead = true;
    };
  }, []);

  /* Todos los días: archivo histórico + días recientes de la previsión que aún no estén en él */
  const all = useMemo(() => {
    const m = new Map<string, Day>();
    const put = (t: string, get: (k: K) => number | null | undefined) => {
      const v = COLS.map(get);
      if (v.some((x) => x == null)) return;
      m.set(t, { p: v[0]!, tx: v[1]!, tn: v[2]!, w: v[3]!, g: v[4]!, d: v[5]! });
    };
    if (arch) arch.time.forEach((t, i) => put(t, (k) => arch.cols[k]?.[i]));
    recent.time.slice(0, offset).forEach((t, i) => {
      if (!m.has(t)) put(t, (k) => recent[k]?.[i]);
    });
    return m;
  }, [arch, recent, offset]);

  const now = new Date();
  const thisYear = now.getFullYear();
  const fullYears = [5, 4, 3, 2, 1].map((k) => thisYear - k);
  const todayMD = ymd(now).slice(5);
  const span = `${fullYears[0]}–${fullYears[4]}`;

  const groups = useMemo(() => {
    const byM: Record<string, [string, Day][]> = {};
    const byY: Record<string, [string, Day][]> = {};
    const byYtd: Record<string, [string, Day][]> = {};
    for (const [t, x] of all) {
      (byM[t.slice(0, 7)] ??= []).push([t, x]);
      (byY[t.slice(0, 4)] ??= []).push([t, x]);
      if (t.slice(5) < todayMD) (byYtd[t.slice(0, 4)] ??= []).push([t, x]);
    }
    const conv = (o: Record<string, [string, Day][]>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, stat(v)])) as Record<string, Stat>;
    return { ms: conv(byM), ys: conv(byY), ytd: conv(byYtd) };
  }, [all, todayMD]);

  const last30 = useMemo(() => {
    const out: [string, Day][] = [];
    const d0 = new Date();
    for (let k = 30; k >= 1; k--) {
      const t = ymd(new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() - k));
      const x = all.get(t);
      if (x) out.push([t, x]);
    }
    return out;
  }, [all]);

  const months = useMemo(() => {
    const d0 = new Date();
    const ys = [5, 4, 3, 2, 1].map((k) => d0.getFullYear() - k);
    const list =
      period === "12"
        ? Array.from({ length: 12 }, (_, j) => new Date(d0.getFullYear(), d0.getMonth() - (11 - j), 1))
        : Array.from({ length: 12 }, (_, j) => new Date(Number(period), j, 1));
    return list.map((d) => {
      const key = ym(d);
      const s = groups.ms[key];
      return {
        key,
        d,
        s: s && s.n > 0 ? s : null,
        avg: avgStat(ys.map((y) => groups.ms[`${y}-${key.slice(5)}`])),
        partial: key === ym(d0),
        future: d > d0,
      };
    });
  }, [groups, period]);

  const years = [5, 4, 3, 2, 1, 0].map((k) => {
    const y = String(thisYear - k);
    const s = groups.ys[y];
    return { y, s: s && s.n > 0 ? s : null, partial: k === 0 };
  });
  const yAvg = avgStat(fullYears.map((y) => groups.ys[String(y)]));
  const ytdAvg = avgStat(fullYears.map((y) => groups.ytd[String(y)]));
  const yNow = groups.ys[String(thisYear)];

  const periodName = period === "12" ? "los últimos 12 meses" : period;
  const monthHead = (m: (typeof months)[number]) => <b>{cap(fMonLong.format(m.d))}</b>;
  const noData = (m: (typeof months)[number]) => (m.future ? "aún no ha llegado" : "sin datos");

  function build(): View | null {
    /* ----- último mes, día a día ----- */
    if (mode === "mes") {
      const L = last30;
      if (!L.length) return null;
      const ends = [dm(L[0][0]), dm(L[Math.floor(L.length / 2)][0]), "ayer"];
      const base = { labels: null, ends, gap: "gap-[2px]", prompt: "Toca o desliza sobre el gráfico para ver cada día." };
      if (metric === "lluvia") {
        const tot = L.reduce((a, [, x]) => a + x.p, 0);
        const mx = argmax(L, ([, x]) => x.p)!;
        return {
          ...base,
          stats: [
            { big: mm(tot), small: "l/m² en 30 días", accent: true },
            { big: String(L.filter(([, x]) => x.p >= 1).length), small: "días con lluvia" },
            { big: mm(mx[1].p), small: mx[1].p > 0 ? `máx., el ${dm(mx[0])}` : "máximo diario" },
          ],
          bars: L.map(([t, x]) => ({ key: t, lo: 0, hi: x.p, top: "", color: RAIN })),
          min: 0,
          max: Math.max(5, mx[1].p),
          hover: (i) => <><b>{day(L[i][0])}</b>: {L[i][1].p >= 0.1 ? `${mm(L[i][1].p)} l/m²` : "sin lluvia"}</>,
          legend: null,
          aria: `Lluvia diaria de los últimos 30 días: ${mm(tot)} l/m² en total`,
        };
      }
      if (metric === "temp") {
        const s = stat(L);
        return {
          ...base,
          stats: [
            { big: `${n1(s.tx)}°`, small: "media de las máximas", accent: true },
            { big: `${n1(s.tn)}°`, small: "media de las mínimas" },
            { big: `${Math.round(s.hi)}°/${Math.round(s.lo)}°`, small: `extremos: ${dm(s.hiT)} y ${dm(s.loT)}` },
          ],
          bars: L.map(([t, x]) => ({ key: t, lo: x.tn, hi: x.tx, top: "", color: TEMP })),
          min: Math.floor(s.lo) - 1,
          max: Math.ceil(s.hi) + 1,
          hover: (i) => <><b>{day(L[i][0])}</b>: mínima {n1(L[i][1].tn)}°, máxima {n1(L[i][1].tx)}°</>,
          legend: <span>Cada barra va de la mínima a la máxima del día.</span>,
          aria: `Temperaturas de los últimos 30 días: máximas de ${n1(s.tx)} y mínimas de ${n1(s.tn)} grados de media`,
        };
      }
      const s = stat(L);
      return {
        ...base,
        stats: [
          { big: String(s.windy), small: "días ventosos", accent: true },
          { big: String(Math.round(s.gmax)), small: `km/h, racha máx. (${dm(s.gmaxT)})` },
          { big: SECT[s.dom].n, small: "el viento más frecuente" },
        ],
        bars: L.map(([t, x]) => ({ key: t, lo: 0, hi: x.w, ghost: x.g, top: "", color: windy(x) ? STRONG : RAIN })),
        min: 0,
        max: Math.max(40, s.gmax),
        hover: (i) => {
          const x = L[i][1];
          return <><b>{day(L[i][0])}</b>: hasta {Math.round(x.w)} km/h, rachas de {Math.round(x.g)} · {SECT[sector(x.d)].n}</>;
        },
        legend: <><Key c={RAIN}>Viento máximo</Key><Key c="rgba(255,255,255,.2)">Rachas</Key><Key c={STRONG}>Día ventoso</Key></>,
        aria: `Viento de los últimos 30 días: ${s.windy} días ventosos, racha máxima de ${Math.round(s.gmax)} km/h`,
      };
    }

    /* ----- mes a mes ----- */
    if (mode === "meses") {
      if (!arch) return null;
      const done = months.filter((m) => !m.future && m.s);
      const labels = months.map((m) => mon(m.d));
      const partialNote = months.some((m) => m.partial) ? <span>El mes en curso va rayado: aún no ha terminado.</span> : null;
      const legend = <><Key c={metric === "temp" ? TEMP : RAIN}>{period === "12" ? "Últimos 12 meses" : period}</Key><Key c="rgba(255,255,255,.25)">Media {span}</Key>{partialNote}</>;
      const base = { labels, gap: "gap-1", prompt: "Toca un mes para ver su detalle.", legend };
      if (metric === "lluvia") {
        const tot = done.reduce((a, m) => a + m.s!.p, 0);
        const avgTot = done.reduce((a, m) => a + (m.avg?.p ?? 0), 0);
        const mx = argmax(done, (m) => m.s!.p);
        return {
          ...base,
          stats: [
            { big: mm(tot), small: period === "12" ? "l/m² en 12 meses" : `l/m² en ${period}`, accent: true },
            { big: avgTot > 0 ? pct(tot, avgTot) : "–", small: "que la media de 5 años" },
            { big: mx ? mm(mx.s!.p) : "–", small: mx ? `más lluvioso: ${mon(mx.d)}` : "más lluvioso" },
          ],
          bars: months.map((m) => ({ key: m.key, lo: 0, hi: m.s && !m.future ? m.s.p : null, cLo: 0, cHi: m.avg?.p ?? null, top: m.s && !m.future ? String(Math.round(m.s.p)) : " ", color: RAIN, striped: m.partial })),
          min: 0,
          max: Math.max(20, ...months.map((m) => Math.max(m.s?.p ?? 0, m.avg?.p ?? 0))),
          hover: (i) => {
            const m = months[i];
            return <>{monthHead(m)}: {m.future || !m.s ? noData(m) : `${mm(m.s.p)} l/m²${m.partial ? " hasta ayer" : ""}`}{m.avg && <span className="text-sky-200"> · media del mes, {mm(m.avg.p)}</span>}</>;
          },
          aria: `Lluvia mes a mes en ${periodName}`,
        };
      }
      if (metric === "temp") {
        const mT = done.length ? done.reduce((a, m) => a + mean(m.s!), 0) / done.length : 0;
        const aT = done.filter((m) => m.avg).length ? done.reduce((a, m) => a + (m.avg ? mean(m.avg) : 0), 0) / done.filter((m) => m.avg).length : 0;
        const hot1 = argmax(done, (m) => m.s!.tx);
        const vals = months.flatMap((m) => [m.s?.tn, m.s?.tx, m.avg?.tn, m.avg?.tx]).filter((v): v is number => v != null);
        return {
          ...base,
          stats: [
            { big: done.length ? `${n1(mT)}°` : "–", small: `temperatura media en ${periodName}`, accent: true },
            { big: done.length && aT ? delta(mT, aT) : "–", small: "respecto a la media de 5 años" },
            { big: hot1 ? `${Math.round(hot1.s!.tx)}°` : "–", small: hot1 ? `máximas más altas: ${mon(hot1.d)}` : "mes más cálido" },
          ],
          bars: months.map((m) => ({ key: m.key, lo: m.s?.tn ?? 0, hi: m.s && !m.future ? m.s.tx : null, cLo: m.avg?.tn ?? null, cHi: m.avg?.tx ?? null, top: m.s && !m.future ? `${Math.round(m.s.tx)}°` : " ", color: TEMP, striped: m.partial })),
          min: Math.floor(Math.min(...vals, 10)) - 1,
          max: Math.ceil(Math.max(...vals, 15)) + 1,
          hover: (i) => {
            const m = months[i];
            return <>{monthHead(m)}: {m.future || !m.s ? noData(m) : `máximas de ${n1(m.s.tx)}° y mínimas de ${n1(m.s.tn)}° de media`}{m.avg && <span className="text-sky-200"> · lo normal, {n1(m.avg.tx)}° y {n1(m.avg.tn)}°</span>}</>;
          },
          aria: `Temperaturas mes a mes en ${periodName}`,
        };
      }
      const tot = done.reduce((a, m) => a + m.s!.windy, 0);
      const avgTot = done.reduce((a, m) => a + (m.avg?.windy ?? 0), 0);
      const mx = argmax(done, (m) => m.s!.windy);
      return {
        ...base,
        stats: [
          { big: String(tot), small: `días ventosos en ${periodName}`, accent: true },
          { big: avgTot > 0 ? pct(tot, avgTot) : "–", small: "que la media de 5 años" },
          { big: mx ? String(mx.s!.windy) : "–", small: mx ? `más ventoso: ${mon(mx.d)}` : "mes más ventoso" },
        ],
        bars: months.map((m) => ({ key: m.key, lo: 0, hi: m.s && !m.future ? m.s.windy : null, cLo: 0, cHi: m.avg?.windy ?? null, top: m.s && !m.future ? String(m.s.windy) : " ", color: RAIN, striped: m.partial })),
        min: 0,
        max: Math.max(5, ...months.map((m) => Math.max(m.s?.windy ?? 0, m.avg?.windy ?? 0))),
        hover: (i) => {
          const m = months[i];
          if (m.future || !m.s) return <>{monthHead(m)}: {noData(m)}</>;
          return <>{monthHead(m)}: {m.s.windy} días ventosos{m.partial ? " hasta ayer" : ""}, racha máx. de {Math.round(m.s.gmax)} km/h, sobre todo {SECT[m.s.dom].n}{m.avg && <span className="text-sky-200"> · media del mes, {n1(m.avg.windy)} días</span>}</>;
        },
        aria: `Días ventosos mes a mes en ${periodName}`,
      };
    }

    /* ----- por años ----- */
    if (!arch || !yNow || !yAvg) return null;
    const labels = years.map((y) => y.y);
    const note = <span>{thisYear} va rayado: el año aún no ha terminado.</span>;
    const base = { labels, gap: "gap-3", prompt: "Toca un año para ver su detalle." };
    if (metric === "lluvia") {
      const mx = argmax(years.filter((y) => y.s && !y.partial), (y) => y.s!.p);
      return {
        ...base,
        stats: [
          { big: mm(yNow.p), small: `l/m² en ${thisYear}, hasta ayer`, accent: true },
          { big: ytdAvg && ytdAvg.p > 0 ? pct(yNow.p, ytdAvg.p) : "–", small: "que la media a estas alturas del año" },
          { big: mm(yAvg.p), small: `media anual ${span}` },
        ],
        bars: years.map((y) => ({ key: y.y, lo: 0, hi: y.s?.p ?? null, top: y.s ? String(Math.round(y.s.p)) : " ", color: RAIN, striped: y.partial })),
        min: 0,
        max: Math.max(100, yAvg.p, ...years.map((y) => y.s?.p ?? 0)),
        line: yAvg.p,
        hover: (i) => {
          const y = years[i];
          if (!y.s) return <><b>{y.y}</b>: sin datos</>;
          return <><b>{y.y}</b>: {mm(y.s.p)} l/m²{y.partial ? " hasta ayer" : <span className="text-sky-200"> · {pct(y.s.p, yAvg.p)} respecto a la media</span>}</>;
        },
        legend: <><Key c={STRONG} dashed>Media anual</Key>{note}{mx && <span>Año más lluvioso: {mx.y}.</span>}</>,
        aria: `Lluvia por años: ${years.map((y) => `${y.y} ${y.s ? mm(y.s.p) : "sin datos"}`).join(", ")}`,
      };
    }
    if (metric === "temp") {
      const vals = years.filter((y) => y.s).map((y) => mean(y.s!));
      const warm = argmax(years.filter((y) => y.s && !y.partial), (y) => mean(y.s!));
      const lo = Math.floor(Math.min(...vals, mean(yAvg))) - 1;
      return {
        ...base,
        stats: [
          { big: `${n1(mean(yNow))}°`, small: `media de ${thisYear}, hasta ayer`, accent: true },
          { big: ytdAvg ? delta(mean(yNow), mean(ytdAvg)) : "–", small: "que la media a estas alturas del año" },
          { big: warm ? `${n1(mean(warm.s!))}°` : "–", small: warm ? `año más cálido: ${warm.y}` : "año más cálido" },
        ],
        bars: years.map((y) => ({ key: y.y, lo, hi: y.s ? mean(y.s) : null, top: y.s ? `${n1(mean(y.s))}°` : " ", color: TEMP, striped: y.partial })),
        min: lo,
        max: Math.ceil(Math.max(...vals, mean(yAvg))) + 0.5,
        line: mean(yAvg),
        lineColor: "#ffffff",
        hover: (i) => {
          const y = years[i];
          if (!y.s) return <><b>{y.y}</b>: sin datos</>;
          return <><b>{y.y}</b>: media de {n1(mean(y.s))}° (máximas de {n1(y.s.tx)}°, mínimas de {n1(y.s.tn)}°) · más calor, {Math.round(y.s.hi)}° el {dm(y.s.hiT)}</>;
        },
        legend: <><Key c="#ffffff" dashed>Media {span}: {n1(mean(yAvg))}°</Key>{note}</>,
        aria: `Temperatura media por años: ${years.map((y) => `${y.y} ${y.s ? n1(mean(y.s)) : "sin datos"}`).join(", ")}`,
      } as View & { lineColor: string };
    }
    const mxw = argmax(years.filter((y) => y.s && !y.partial), (y) => y.s!.windy);
    return {
      ...base,
      stats: [
        { big: String(yNow.windy), small: `días ventosos en ${thisYear}`, accent: true },
        { big: ytdAvg && ytdAvg.windy > 0 ? pct(yNow.windy, ytdAvg.windy) : "–", small: "que la media a estas alturas del año" },
        { big: String(Math.round(yNow.gmax)), small: `km/h, racha máx. de ${thisYear} (${dm(yNow.gmaxT)})` },
      ],
      bars: years.map((y) => ({ key: y.y, lo: 0, hi: y.s?.windy ?? null, top: y.s ? String(y.s.windy) : " ", color: RAIN, striped: y.partial })),
      min: 0,
      max: Math.max(20, yAvg.windy, ...years.map((y) => y.s?.windy ?? 0)),
      line: yAvg.windy,
      hover: (i) => {
        const y = years[i];
        if (!y.s) return <><b>{y.y}</b>: sin datos</>;
        return <><b>{y.y}</b>: {y.s.windy} días ventosos{y.partial ? " hasta ayer" : ""}, racha máx. de {Math.round(y.s.gmax)} km/h ({dm(y.s.gmaxT)}), sobre todo {SECT[y.s.dom].n}</>;
      },
      legend: <><Key c={STRONG} dashed>Media anual: {Math.round(yAvg.windy)} días</Key>{note}{mxw && <span>Año más ventoso: {mxw.y}.</span>}</>,
      aria: `Días ventosos por años: ${years.map((y) => `${y.y} ${y.s ? y.s.windy : "sin datos"}`).join(", ")}`,
    };
  }

  const v = build() as (View & { lineColor?: string }) | null;
  const h = v && hot != null && hot < v.bars.length ? v.hover(hot) : null;

  const pill = (on: boolean) =>
    `min-h-11 cursor-pointer rounded-full font-semibold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-400 active:scale-[.98] ${
      on ? "bg-sky-300 text-[#062a40]" : "bg-white/10 hover:bg-white/15"
    }`;
  const reset = () => setHot(null);

  return (
    <section className="mx-auto max-w-3xl px-4 pt-8">
      <h2 className="flex items-center gap-2 text-2xl font-bold">
        <History width={24} height={24} aria-hidden className="text-sky-300" /> Histórico
      </h2>
      <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label="Qué quieres ver">
        {METRICS.map(({ id, label, I }) => (
          <button
            key={id}
            onClick={() => { setMetric(id); reset(); }}
            aria-pressed={metric === id}
            className={`flex min-h-14 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-2xl border px-2 text-sm font-semibold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-400 active:scale-[.98] ${
              metric === id ? "border-orange-400 bg-white/15" : "border-white/10 bg-white/5 hover:bg-white/10"
            }`}
          >
            <I width={20} height={20} aria-hidden className={metric === id ? "text-orange-300" : "text-sky-200"} />
            {label}
          </button>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        {([["mes", "Último mes"], ["meses", "Mes a mes"], ["anos", "Por años"]] as [Mode, string][]).map(([id, label]) => (
          <button key={id} onClick={() => { setMode(id); reset(); }} aria-pressed={mode === id} className={`flex-1 px-3 text-[15px] ${pill(mode === id)}`}>
            {label}
          </button>
        ))}
      </div>
      {mode === "meses" && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {["12", ...[0, 1, 2, 3, 4, 5].map((k) => String(thisYear - k))].map((p) => (
            <button
              key={p}
              onClick={() => { setPeriod(p); reset(); }}
              aria-pressed={period === p}
              className={`min-h-11 shrink-0 cursor-pointer rounded-full border px-4 text-sm font-semibold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-400 active:scale-[.98] ${
                period === p ? "border-sky-300 bg-sky-300/20" : "border-white/15 hover:bg-white/10"
              }`}
            >
              {p === "12" ? "Últimos 12 meses" : p}
            </button>
          ))}
        </div>
      )}

      <div className="mt-4 rounded-3xl border border-white/10 bg-white/5 p-4">
        {v ? (
          <>
            <div className="grid grid-cols-3 gap-3">
              {v.stats.map((s) => (
                <div key={s.small} className="min-w-0">
                  <div className={`font-bold leading-tight ${s.big.length > 7 ? "text-xl" : s.big.length > 5 ? "text-2xl" : "text-3xl"} ${s.accent ? "text-sky-300" : ""}`}>{s.big}</div>
                  <div className="text-sm text-sky-100">{s.small}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 min-h-10 text-sm" aria-live="polite">
              {h ?? <span className="text-sky-200">{v.prompt}</span>}
            </div>
            <Chart bars={v.bars} min={v.min} max={v.max} line={v.line} lineColor={v.lineColor} hot={hot} setHot={setHot} aria={v.aria} gap={v.gap} />
            {v.labels ? (
              <div className={`mt-1 flex ${v.gap}`}>
                {v.labels.map((l) => (
                  <span key={l} className="min-w-0 flex-1 text-center text-xs text-sky-200">{l}</span>
                ))}
              </div>
            ) : (
              v.ends && (
                <div className="mt-1 flex justify-between text-xs text-sky-200">
                  {v.ends.map((l, i) => <span key={i}>{l}</span>)}
                </div>
              )
            )}
            {v.legend && <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-sky-200">{v.legend}</p>}
          </>
        ) : err ? (
          <p className="text-sm">No he podido cargar el histórico. Prueba a actualizar en un rato.</p>
        ) : (
          <div className="h-64 animate-pulse rounded-2xl bg-white/10" />
        )}
      </div>
      <p className="mt-2 text-xs text-sky-200">
        {metric === "lluvia" && "1 l/m² equivale a 1 mm de lluvia. "}
        {metric === "viento" && `Día ventoso: con rachas de ${GUST} km/h o más. `}
        Datos del archivo histórico de Open-Meteo para Pals.
      </p>
    </section>
  );
}
