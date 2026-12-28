import type { Metadata } from "next";
import { AlertTriangle, ArrowLeft, CalendarDays, Compass, ExternalLink, HelpCircle, MapPin, ScrollText } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { DICTS } from "@/lib/dict";
import { SITE_URL } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { monthName } from "@/lib/sea";
import { NAUTIC, REVIEWED, SOURCES, WIND_DIRS, relClass } from "@/lib/nautic";
import CLIMATE from "@/lib/wind-climate.json";
import Header from "@/components/header";
import Footer from "@/components/footer";
import HeroPhoto from "@/components/hero-photo";
import NauticLive from "@/components/nautic-live";
import { OfficialAlerts } from "@/components/official";

type Props = { params: Promise<{ lang: string }> };
const PATH = "/kitesurf-windsurf";
const SECTOR = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
/* Color de cada tipo de viento en la tabla: de mar (verde) a de tierra (rojo) */
const REL_COLORS = ["#22c55e", "#4ade80", "#38bdf8", "#f59e0b", "#ef4444"];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Lang;
  const N = NAUTIC[lang];
  return pageMeta(lang, PATH, N.title, N.description);
}

export default async function Nautic({ params }: Props) {
  const lang = (await params).lang as Lang;
  const t = DICTS[lang];
  const N = NAUTIC[lang];
  const mon = (m: number) => monthName(t.locale, m);
  const date = new Intl.DateTimeFormat(t.locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${REVIEWED}T12:00`));
  const months = CLIMATE.months;
  const best = [...months].sort((a, b) => b.ride12 - a.ride12).slice(0, 3).sort((a, b) => a.m - b.m);
  const list = (xs: string[]) => new Intl.ListFormat(t.locale, { type: "conjunction" }).format(xs);
  const span = `${CLIMATE.from.slice(0, 4)}–${CLIMATE.to.slice(0, 4)}`;
  const maxPct = Math.max(...months.map((m) => m.ride12));
  const dirName = (k: string) => t.winds[SECTOR.indexOf(k)]?.n ?? k;
  const tourism = SOURCES.tourism[lang];
  const srcUrl = (k: string) => (k === "tourism" ? tourism : (SOURCES as unknown as Record<string, string>)[k]);

  const url = `${SITE_URL}/${lang}${PATH}`;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#page`,
        url,
        name: N.title,
        description: N.description,
        inLanguage: t.locale,
        dateModified: REVIEWED,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#beach` },
        breadcrumb: {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "MeteoPals", item: `${SITE_URL}/${lang}` },
            { "@type": "ListItem", position: 2, name: N.nav, item: url },
          ],
        },
      },
      { "@type": "FAQPage", "@id": `${url}#faq`, inLanguage: t.locale, mainEntity: N.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };
  const card = "min-w-0 rounded-3xl border border-white/10 bg-white/5 p-5";
  const h2 = "flex items-center gap-2 text-2xl font-bold";

  return (
    <main className="min-h-dvh" style={{ paddingBottom: "max(4rem, env(safe-area-inset-bottom))" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <div className="relative overflow-hidden bg-gradient-to-b from-[#1d5fa8] via-[#1b6fb3] to-[#0a2a4f]" style={{ paddingTop: "env(safe-area-inset-top)" }}>
        <HeroPhoto alt={t.meta.photoAlt} />
        <div className="relative mx-auto max-w-3xl px-4 pb-6 pt-4">
          <Header path={PATH} />
          <a href={`/${lang}`} className="mt-6 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-sky-100 hover:text-white">
            <ArrowLeft width={16} height={16} aria-hidden /> {t.nav.home}
          </a>
          <h1 className="mt-1 text-[2.1rem] font-extrabold leading-[1.05] tracking-tight sm:text-5xl">{N.h1}</h1>
          <p className="mt-3 leading-relaxed text-sky-50">{N.intro}</p>
          <OfficialAlerts context="kite" />
          <div className="mt-5">
            <NauticLive />
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-3xl gap-6 px-4 pt-6">
        <section className={card} aria-labelledby="s-winds">
          <h2 id="s-winds" className={h2}>
            <Compass width={22} height={22} aria-hidden className="text-sky-300" /> {N.winds.title}
          </h2>
          <p className="mt-3 leading-relaxed text-sky-50">{N.winds.intro}</p>
          <ul className="mt-3 grid gap-2">
            {WIND_DIRS.map((d, i) => {
              const c = relClass(d);
              return (
                <li key={d} className="flex items-start gap-3 rounded-2xl bg-white/5 p-3 text-sm">
                  <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden className="mt-0.5 shrink-0" style={{ transform: `rotate(${d + 180}deg)` }}>
                    <path d="M12 3 L18 19 L12 15 L6 19 Z" fill={REL_COLORS[c]} />
                  </svg>
                  <span>
                    <b>
                      {t.winds[i].n} <span className="font-normal text-sky-200">({SECTOR[i]})</span>
                    </b>
                    <br />
                    <span className="text-sky-100">{N.winds.rows[i]}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={card} aria-labelledby="s-rules">
          <h2 id="s-rules" className={h2}>
            <ScrollText width={22} height={22} aria-hidden className="text-amber-300" /> {N.rules.title}
          </h2>
          <ul className="mt-3 grid gap-3">
            {N.rules.items.map((r) => (
              <li key={r.t}>
                <h3 className="font-bold">{r.t}</h3>
                <p className="mt-0.5 leading-relaxed text-sky-100">
                  {r.d}{" "}
                  <a href={srcUrl(r.src)} target="_blank" rel="noopener" className="whitespace-nowrap text-sky-300 underline underline-offset-2 hover:text-white">
                    {N.sourceOne} ↗
                  </a>
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-4 rounded-2xl bg-amber-400/15 p-3 text-sm leading-relaxed">{N.rules.contact}</p>
        </section>

        <section className={card} aria-labelledby="s-where">
          <h2 id="s-where" className={h2}>
            <MapPin width={22} height={22} aria-hidden className="text-sky-300" /> {N.where.title}
          </h2>
          {N.where.paras.map((p) => (
            <p key={p} className="mt-3 leading-relaxed text-sky-50">
              {p}
            </p>
          ))}
        </section>

        <section className={card} aria-labelledby="s-climate">
          <h2 id="s-climate" className={h2}>
            <CalendarDays width={22} height={22} aria-hidden className="text-sky-300" /> {N.climate.title}
          </h2>
          <p className="mt-3 leading-relaxed text-sky-50">{N.climate.summary(list(best.map((m) => mon(m.m))), `${t.winds[4].n}, ${t.winds[5].n}`)}</p>
          <p className="mt-2 text-sm text-sky-200">{N.climate.intro(span)}</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">{N.climate.title}</caption>
              <thead>
                <tr className="border-b border-white/15 text-sky-200">
                  {N.climate.cols.map((c, i) => (
                    <th key={c} scope="col" className={`py-2 pl-2 font-semibold first:pl-0 ${i === 3 ? "hidden min-[440px]:table-cell" : ""}`}>
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {months.map((m) => (
                  <tr key={m.m} className="border-b border-white/5">
                    <th scope="row" className="py-2 font-semibold capitalize">
                      {mon(m.m)}
                    </th>
                    <td className="py-2 pl-2">
                      <span className="flex items-center gap-2">
                        <span className="h-2 rounded-full bg-sky-400" style={{ width: `${(m.ride12 / maxPct) * 4}rem` }} aria-hidden />
                        <b>{m.ride12} %</b>
                      </span>
                    </td>
                    <td className="py-2 pl-2 text-sky-100">{m.ride16} %</td>
                    <td className="hidden py-2 pl-2 text-sky-100 min-[440px]:table-cell">{dirName(Object.keys(m.dirs)[0])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={card} aria-labelledby="s-safety">
          <h2 id="s-safety" className={h2}>
            <AlertTriangle width={22} height={22} aria-hidden className="text-red-300" /> {N.safety.title}
          </h2>
          <ul className="mt-3 grid gap-2">
            {N.safety.items.map((s) => (
              <li key={s} className="flex items-start gap-3 leading-relaxed">
                <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-300" aria-hidden />
                <span className="text-sky-50">{s}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={card} aria-labelledby="s-faq">
          <h2 id="s-faq" className={h2}>
            <HelpCircle width={22} height={22} aria-hidden className="text-sky-300" /> {N.faqTitle}
          </h2>
          <div className="mt-3 divide-y divide-white/10">
            {N.faq.map((f, i) => (
              <details key={i} className="group py-3" open={i === 0}>
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-semibold">
                  <h3>{f.q}</h3>
                  <span aria-hidden className="text-xl text-sky-300 transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-1 leading-relaxed text-sky-100">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={card} aria-labelledby="s-src">
          <h2 id="s-src" className="text-lg font-bold">
            {N.sourcesTitle}
          </h2>
          <ul className="mt-2 grid gap-1 text-sm">
            {(Object.keys(N.sourceNames) as (keyof typeof N.sourceNames)[]).map((k) => (
              <li key={k}>
                <a href={srcUrl(k)} target="_blank" rel="noopener" className="inline-flex min-h-9 items-center gap-1.5 text-sky-200 underline-offset-2 hover:text-white hover:underline">
                  <ExternalLink width={14} height={14} aria-hidden className="shrink-0" /> {N.sourceNames[k]}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-sky-300">{N.reviewed(date)}</p>
        </section>
      </div>
      <Footer lang={lang} path={PATH} />
    </main>
  );
}
