"use client";

import { useEffect, useState } from "react";
import { Droplets } from "lucide-react";
import { usePrefs } from "./prefs";
import { FEEL_COLORS, SEA, feelLevel, monthName } from "@/lib/sea";

type Marine = {
  current?: { sea_surface_temperature: number | null };
  hourly: { time: string[]; sea_surface_temperature: (number | null)[] };
};

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/* Temperatura del mar de hoy y de los próximos días, comparada con lo normal del mes */
export default function SeaLive() {
  const { t, num } = usePrefs();
  const [m, setM] = useState<Marine | null>(null);
  const [err, setErr] = useState(false);

  useEffect(() => {
    fetch("/api/tiempo/marine")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(setM)
      .catch(() => setErr(true));
  }, []);

  const today = ymd(new Date());
  const byDay = new Map<string, number[]>();
  m?.hourly.time.forEach((x, i) => {
    const v = m.hourly.sea_surface_temperature[i];
    if (v != null && x.slice(0, 10) >= today) (byDay.get(x.slice(0, 10)) ?? byDay.set(x.slice(0, 10), []).get(x.slice(0, 10))!).push(v);
  });
  const days = [...byDay.entries()].slice(0, 7).map(([d, v]) => ({ d, v: v.reduce((a, b) => a + b, 0) / v.length }));
  const now = m?.current?.sea_surface_temperature ?? days[0]?.v ?? null;
  const month = new Date().getMonth() + 1;
  const normal = SEA.months[month - 1].avg;
  const fmtDay = new Intl.DateTimeFormat(t.locale, { weekday: "short", day: "numeric" });

  if (err) return <p className="rounded-3xl bg-white/10 p-5">{t.sea.error}</p>;
  if (now == null) return <div className="h-56 animate-pulse rounded-3xl bg-white/10" aria-label={t.sea.loading} />;

  const diff = now - normal;
  const lvl = feelLevel(now);
  return (
    <div className="rounded-3xl border border-white/15 bg-[#0a2a4f]/60 p-5 backdrop-blur-md" aria-live="polite">
      <div className="flex items-center gap-2 text-sm text-sky-100">
        <Droplets width={16} height={16} aria-hidden /> {t.sea.now}
      </div>
      <div className="mt-1 flex flex-wrap items-end gap-x-4 gap-y-1">
        <span className="text-6xl font-extrabold leading-none">{num(now)}°</span>
        <span className="pb-1 text-sm text-sky-100">
          {t.sea.normal(monthName(t.locale, month), num(normal))}
          <br />
          <b className="text-white">{t.sea.vsNormal(`${diff >= 0 ? "+" : "−"}${num(Math.abs(diff))}°`)}</b>
        </span>
      </div>
      <p className="mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold text-[#0a2a4f]" style={{ background: FEEL_COLORS[lvl] }}>
        {t.sea.feelNow(t.sea.feel[lvl].n.toLowerCase())}
      </p>
      {days.length > 1 && (
        <>
          <div className="mt-5 text-sm font-semibold text-sky-100">{t.sea.next}</div>
          <ul className="mt-2 grid grid-cols-7 gap-1 text-center">
            {days.map((x) => (
              <li key={x.d} className="rounded-xl bg-white/5 py-2">
                <div className="text-[11px] text-sky-200">{fmtDay.format(new Date(`${x.d}T12:00`))}</div>
                <div className="text-sm font-bold">{num(x.v)}°</div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
