"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Wind } from "lucide-react";
import { usePrefs } from "./prefs";
import { KMH_PER_KN, NAUTIC, VERDICT_COLORS, hourVerdict, relClass } from "@/lib/nautic";

type Forecast = {
  hourly: { time: string[]; wind_speed_10m: number[]; wind_gusts_10m: number[]; wind_direction_10m: number[] };
};
type Marine = { hourly: { time: string[]; wave_height: (number | null)[] } };
type Hour = { time: string; kn: number; gust: number; dir: number; wave: number | null; v: number };

const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const FROM = 9;
const TO = 20;

/* La flecha apunta hacia donde sopla el viento (de donde viene + 180°) */
function Arrow({ dir, color }: { dir: number; color: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden style={{ transform: `rotate(${dir + 180}deg)` }}>
      <path d="M12 3 L18 19 L12 15 L6 19 Z" fill={color} />
    </svg>
  );
}

/* Franja más larga de horas navegables (veredicto 1 o 2) */
function bestWindow(hours: Hour[]) {
  let best: [number, number] | null = null;
  let start = -1;
  hours.forEach((h, i) => {
    const ok = h.v === 1 || h.v === 2;
    if (ok && start < 0) start = i;
    if ((!ok || i === hours.length - 1) && start >= 0) {
      const end = ok ? i : i - 1;
      if (!best || end - start > best[1] - best[0]) best = [start, end];
      start = -1;
    }
  });
  return best as [number, number] | null;
}

export default function NauticLive() {
  const { lang, t, num, windV, uLabel } = usePrefs();
  const N = NAUTIC[lang].live;
  const [hours, setHours] = useState<Hour[] | null>(null);
  const [err, setErr] = useState(false);
  const [sel, setSel] = useState(0);

  useEffect(() => {
    Promise.all([
      fetch("/api/tiempo/forecast").then((r) => (r.ok ? (r.json() as Promise<Forecast>) : Promise.reject(r.status))),
      fetch("/api/tiempo/marine").then((r) => (r.ok ? (r.json() as Promise<Marine>) : null)).catch(() => null),
    ])
      .then(([f, m]) => {
        const waves = new Map<string, number | null>();
        m?.hourly.time.forEach((x, i) => waves.set(x, m.hourly.wave_height[i]));
        const today = ymd(new Date());
        const H = f.hourly;
        const out: Hour[] = [];
        H.time.forEach((time, i) => {
          const hr = Number(time.slice(11, 13));
          if (time.slice(0, 10) < today || hr < FROM || hr > TO) return;
          const kn = H.wind_speed_10m[i] / KMH_PER_KN;
          const gust = H.wind_gusts_10m[i] / KMH_PER_KN;
          const dir = H.wind_direction_10m[i];
          if ([kn, gust, dir].some((v) => v == null || Number.isNaN(v))) return;
          out.push({ time, kn, gust, dir, wave: waves.get(time) ?? null, v: hourVerdict(kn, gust, dir) });
        });
        setHours(out);
      })
      .catch(() => setErr(true));
  }, []);

  if (err) return <p className="rounded-3xl bg-white/10 p-5">{N.error}</p>;
  if (!hours) return <div className="h-[1100px] animate-pulse rounded-3xl bg-white/10 sm:h-[960px]" aria-label={N.loading} />;

  const days = [...new Set(hours.map((h) => h.time.slice(0, 10)))].slice(0, 7);
  const dayHours = (d: string) => hours.filter((h) => h.time.startsWith(d));
  const fmtDay = new Intl.DateTimeFormat(t.locale, { weekday: "short", day: "numeric" });
  const fmtLong = new Intl.DateTimeFormat(t.locale, { weekday: "long", day: "numeric", month: "long" });
  /* Los cálculos van en nudos; se muestran en la unidad elegida en el menú */
  const k = (kn: number) => windV(kn * KMH_PER_KN);
  const windName = (deg: number) => t.winds[Math.round((((deg % 360) + 360) % 360) / 45) % 8];

  const nowIso = `${ymd(new Date())}T${String(new Date().getHours()).padStart(2, "0")}:00`;
  const now = hours.find((h) => h.time === nowIso) ?? null;
  const cur = dayHours(days[sel] ?? days[0]);
  const win = bestWindow(cur);
  const danger = cur.some((h) => h.v === 4);
  const month = new Date().getMonth() + 1;
  const summer = month >= 6 && month <= 9;

  return (
    <div className="rounded-3xl border border-white/15 bg-[#0a2a4f]/60 p-4 backdrop-blur-md sm:p-5" aria-live="polite">
      <div className="flex items-center gap-2 text-sm text-sky-100">
        <Wind width={16} height={16} aria-hidden /> {N.title}
      </div>

      {now && (
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex items-end gap-2">
            <span className="text-5xl font-extrabold leading-none">{k(now.kn)}</span>
            <span className="pb-1 text-sm text-sky-100">
              {uLabel} · {N.gust} {k(now.gust)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Arrow dir={now.dir} color="#fff" />
            <span className="text-sm">
              <b>{windName(now.dir).n}</b> <span className="text-sky-100">· {N.rel[relClass(now.dir)]}</span>
            </span>
          </div>
          <span className="rounded-full px-3 py-1 text-sm font-bold text-[#0a2a4f]" style={{ background: VERDICT_COLORS[now.v] }}>
            {N.now}: {N.verdicts[now.v]}
          </span>
        </div>
      )}

      {/* Días: color del mejor momento de cada día */}
      <div className="mt-4 grid grid-cols-7 gap-1" role="tablist" aria-label={N.title}>
        {days.map((d, i) => {
          const hs = dayHours(d);
          const max = Math.max(...hs.map((h) => h.kn));
          const v = hs.some((h) => h.v === 4) ? 4 : hs.some((h) => h.v === 1) ? 1 : hs.some((h) => h.v === 2) ? 2 : hs.some((h) => h.v === 3) ? 3 : 0;
          return (
            <button
              key={d}
              role="tab"
              aria-selected={i === sel}
              onClick={() => setSel(i)}
              className={`min-h-11 rounded-xl py-1.5 text-center transition ${i === sel ? "bg-white text-[#0a2a4f]" : "bg-white/5 hover:bg-white/10"}`}
            >
              <div className="text-[11px] leading-tight opacity-80">{fmtDay.format(new Date(`${d}T12:00`))}</div>
              <div className="text-sm font-bold">{k(max)}</div>
              <div className="mx-auto mt-0.5 h-1.5 w-6 rounded-full" style={{ background: VERDICT_COLORS[v] }} aria-hidden />
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="font-bold">{cap(fmtLong.format(new Date(`${days[sel]}T12:00`)))}</h3>
        <span className="text-sm text-sky-100">
          {N.best}:{" "}
          <b className="text-white">{win ? `${cur[win[0]].time.slice(11, 16)}–${String(Number(cur[win[1]].time.slice(11, 13)) + 1).padStart(2, "0")}:00` : N.bestNone}</b>
        </span>
      </div>

      {danger && (
        <p className="mt-2 flex items-start gap-2 rounded-2xl bg-red-500/20 p-3 text-sm">
          <AlertTriangle width={18} height={18} aria-hidden className="mt-0.5 shrink-0 text-red-300" /> {N.verdictTips[4]}
        </p>
      )}

      {/* Hora a hora */}
      <ul className="mt-3 grid gap-1">
        {cur.map((h) => (
          <li key={h.time} className="grid grid-cols-[2.8rem_1.4rem_minmax(0,1fr)_auto] items-center gap-2 rounded-xl bg-white/5 px-2 py-1.5 text-sm">
            <span className="tabular-nums text-sky-100">{h.time.slice(11, 16)}</span>
            <Arrow dir={h.dir} color={VERDICT_COLORS[h.v]} />
            <span className="min-w-0 leading-tight">
              <b className="tabular-nums">{k(h.kn)}</b>
              <span className="text-sky-200"> / {k(h.gust)} {uLabel}</span>
              <span className="block truncate text-xs text-sky-200">
                {windName(h.dir).n}
                {h.wave != null ? ` · ${N.waves} ${num(h.wave)} m` : ""}
              </span>
            </span>
            <span className="rounded-full px-2 py-0.5 text-xs font-bold text-[#0a2a4f]" style={{ background: VERDICT_COLORS[h.v] }}>
              {N.verdicts[h.v]}
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-3 text-xs text-sky-200">{N.hint}</p>
      {summer && <p className="mt-2 rounded-2xl bg-amber-400/15 p-3 text-sm">{N.season}</p>}

      <ul className="mt-3 grid gap-1 text-xs text-sky-100">
        {N.verdicts.map((v, i) => (
          <li key={v} className="flex items-start gap-2">
            <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: VERDICT_COLORS[i] }} aria-hidden />
            <span>
              <b className="text-white">{v}.</b> {N.verdictTips[i]}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
