"use client";

import { useEffect, useState } from "react";
import { Scale } from "lucide-react";
import { usePrefs } from "./prefs";
import { MODELS, MODELS_T, RIDE_KN, compareModels, type Day } from "@/lib/models";

/* Escala del gráfico: de 0 a 30 nudos (lo que pase de 30 se pinta en el borde) */
const MAX_KN = 30;
const CAT_COLORS = ["#7dd3fc", "#22c55e", "#ef4444"];
const LEVEL_COLORS = ["#f59e0b", "#a3e635", "#22c55e"];

const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

/* Indicador «¿coinciden los modelos?»: un día por fila, un punto por modelo */
export default function ModelsAgree() {
  const { lang, t, windV, uLabel } = usePrefs();
  /* Los modelos llegan en nudos; se muestran en la unidad elegida en el menú */
  const u = (kn: number) => windV(kn * 1.852);
  const T = MODELS_T[lang];
  const [days, setDays] = useState<Day[] | null | false>(null);

  useEffect(() => {
    fetch("/api/tiempo/modelos")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setDays(compareModels(d.hourly)))
      .catch(() => setDays(false));
  }, []);

  const today = new Date();
  const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const tomorrow = new Date(today.getTime() + 864e5);
  const dayName = (date: string) => {
    if (date === ymd(today)) return T.today;
    if (date === ymd(tomorrow)) return T.tomorrow;
    return cap(new Intl.DateTimeFormat(t.locale, { weekday: "short", day: "numeric" }).format(new Date(`${date}T12:00`)));
  };
  const pos = (kn: number) => `${(Math.min(kn, MAX_KN) / MAX_KN) * 100}%`;

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-5" aria-labelledby="s-models">
      <h2 id="s-models" className="flex items-center gap-2 text-2xl font-bold">
        <Scale width={22} height={22} aria-hidden className="text-sky-300" /> {T.title}
      </h2>
      <p className="mt-2 leading-relaxed text-sky-100">{T.intro}</p>

      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-sky-100" aria-label={T.models}>
        {MODELS.map((m) => (
          <li key={m.key} className="flex items-center gap-1.5">
            <span aria-hidden className="inline-block h-3 w-3 rounded-full" style={{ background: m.color }} /> {m.name}
          </li>
        ))}
      </ul>

      {/* Alto reservado para que la página no salte al llegar los datos */}
      <div className="mt-4 min-h-[560px]">
        {days === null && <div className="h-[560px] animate-pulse rounded-2xl bg-white/10" aria-label={T.loading} />}
        {days === false && <p className="text-sky-100">{T.error}</p>}
        {days && (
          <ol className="grid gap-3">
            {days.map((d) => (
              <li key={d.date} className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <span className="font-bold">{dayName(d.date)}</span>
                  <span className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: LEVEL_COLORS[d.level] }}>
                    <span aria-hidden className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: LEVEL_COLORS[d.level] }} />
                    {T.levels[d.level]}
                  </span>
                </div>
                <p className="mt-0.5 text-sm text-sky-100">
                  <b style={{ color: CAT_COLORS[d.cat] }}>{T.cats[d.cat]}</b> · {T.votes(d.votes, d.models.length)}
                </p>
                {/* Escala 0–30 nudos con la marca de 12 nudos */}
                <div className="relative mt-3 h-6" aria-hidden>
                  <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-white/15" />
                  <div className="absolute top-0 h-6 w-px bg-white/40" style={{ left: pos(RIDE_KN) }} />
                  {d.models.map((m, i) => (
                    <span
                      key={m.model.key}
                      className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full ring-2 ring-[#0d3460]"
                      style={{ left: `clamp(7px, ${pos(m.max)}, calc(100% - 7px))`, background: m.model.color, marginTop: `${(i - 2) * 2 - 7}px` }}
                    />
                  ))}
                </div>
                <div className="relative mt-0.5 h-4 text-[11px] text-sky-200" aria-hidden>
                  <span className="absolute left-0">0</span>
                  <span className="absolute -translate-x-1/2" style={{ left: pos(RIDE_KN) }}>
                    {u(RIDE_KN)}
                  </span>
                  <span className="absolute right-0">
                    {u(MAX_KN)}+ {uLabel}
                  </span>
                </div>
                <p className="sr-only">
                  {d.models.map((m) => `${m.model.name}: ${u(m.max)} ${uLabel}, ${T.cats[m.cat]}`).join("; ")}
                </p>
              </li>
            ))}
          </ol>
        )}
      </div>
      <p className="mt-4 text-xs leading-relaxed text-sky-200">{T.legend}</p>
      <p className="mt-2 text-xs leading-relaxed text-sky-200">
        {T.models} {T.graphcast}
      </p>
    </section>
  );
}
