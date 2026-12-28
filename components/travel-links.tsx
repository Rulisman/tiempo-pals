import { CalendarDays } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { GUIDE, MONTHS, guidePage, isTravelLang, travel } from "@/lib/travel";

/* Bloque de enlaces a la guía «Mejor época» y a los cinco meses (solo en los idiomas que los tienen) */
export default function TravelLinks({ lang }: { lang: Lang }) {
  if (!isTravelLang(lang)) return null;
  const g = guidePage(lang);
  const L = travel(lang).labels;
  return (
    <section aria-labelledby="travel-links" className="rounded-3xl border border-white/10 bg-white/5 p-5">
      <h2 id="travel-links" className="flex items-center gap-2 text-2xl font-bold">
        <CalendarDays width={22} height={22} aria-hidden className="text-amber-300" /> {g.h1}
      </h2>
      <p className="mt-2 leading-relaxed text-sky-100">{g.intro}</p>
      <a href={`/${lang}/${GUIDE}`} className="mt-4 flex min-h-11 items-center justify-between rounded-2xl bg-amber-300 px-4 font-bold text-[#0a2a4f] transition hover:bg-amber-200">
        {g.title} <span aria-hidden>›</span>
      </a>
      <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {MONTHS.map((m, i) => (
          <li key={m}>
            <a href={`/${lang}/weather-${m}`} className="flex min-h-11 items-center justify-center rounded-2xl border border-white/15 bg-white/10 px-3 text-center font-semibold transition hover:bg-white/20">
              {L.m[i]}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
