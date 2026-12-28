import type { Metadata } from "next";
import { ArrowLeft, CalendarDays, HelpCircle, Thermometer } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { DICTS } from "@/lib/dict";
import { SITE_URL } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { FEEL_COLORS, SEA, feelLevel, monthName, seaSpan } from "@/lib/sea";
import Header from "@/components/header";
import Footer from "@/components/footer";
import HeroPhoto from "@/components/hero-photo";

import SeaLive from "@/components/sea-live";
import TravelLinks from "@/components/travel-links";

type Props = { params: Promise<{ lang: string }> };
const PATH = "/sea-temperature";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Lang;
  const t = DICTS[lang];
  return pageMeta(lang, PATH, t.sea.title, t.sea.description);
}

export default async function SeaTemperature({ params }: Props) {
  const lang = (await params).lang as Lang;
  const t = DICTS[lang];
  const S = t.sea;
  const nf = new Intl.NumberFormat(t.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const n = (v: number) => nf.format(v);
  const mon = (m: number) => monthName(t.locale, m);
  const span = seaSpan();
  const months = SEA.months;
  const warm = months.reduce((a, b) => (b.avg > a.avg ? b : a));
  const cold = months.reduce((a, b) => (b.avg < a.avg ? b : a));
  const season = months.filter((m) => m.p20 >= 75);
  const lo = Math.floor(Math.min(...months.map((m) => m.min))) - 1;
  const hi = Math.ceil(Math.max(...months.map((m) => m.max))) + 1;
  const P = (v: number) => ((v - lo) / (hi - lo)) * 100;
  const faq = [
    ...[6, 7, 8, 9, 5, 10].map((mm) => {
      const m = months[mm - 1];
      return { q: S.faqMonthQ(mon(mm)), a: S.faqMonthA(mon(mm), n(m.avg), n(m.min), n(m.max), String(m.p20)) };
    }),
    { q: S.faqWarmQ, a: S.faqWarmA(mon(warm.m), n(warm.avg), n(warm.max)) },
    { q: S.faqSourceQ, a: S.faqSourceA(span) },
  ];
  const url = `${SITE_URL}/${lang}${PATH}`;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#page`,
        url,
        name: S.title,
        description: S.description,
        inLanguage: t.locale,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#beach` },
        breadcrumb: {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "MeteoPals", item: `${SITE_URL}/${lang}` },
            { "@type": "ListItem", position: 2, name: S.nav, item: url },
          ],
        },
      },
      { "@type": "FAQPage", "@id": `${url}#faq`, inLanguage: t.locale, mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };
  const card = "rounded-3xl border border-white/10 bg-white/5 p-5";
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
          <h1 className="mt-1 text-[2.1rem] font-extrabold leading-[1.05] tracking-tight sm:text-5xl">{S.h1}</h1>
          <p className="mt-3 leading-relaxed text-sky-50">{S.intro}</p>
          <div className="mt-5">
            <SeaLive />
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-3xl gap-6 px-4 pt-6">
        <section className={card} aria-labelledby="s-months">
          <h2 id="s-months" className={h2}>
            <CalendarDays width={22} height={22} aria-hidden className="text-sky-300" /> {S.byMonth}
          </h2>
          <p className="mt-3 leading-relaxed text-sky-50">
            {S.summary(mon(warm.m), n(warm.avg), mon(cold.m), n(cold.avg), mon(season[0].m), mon(season[season.length - 1].m))}
          </p>
          <p className="mt-2 text-sm text-sky-200">{S.byMonthIntro(span)}</p>

          {/* Gráfico: de la mínima a la máxima de cada mes, con la media */}
          <div className="mt-4 flex h-56 items-stretch gap-1 border-b border-white/20" role="img" aria-label={S.byMonth}>
            {months.map((m) => (
              <div key={m.m} className="flex min-w-0 flex-1 flex-col">
                <span className="h-4 text-center text-[11px] font-bold leading-none">{Math.round(m.avg)}°</span>
                <div className="relative flex-1">
                  <div
                    className="absolute left-1/2 w-3 -translate-x-1/2 rounded-full opacity-70"
                    style={{ bottom: `${P(m.min)}%`, height: `${P(m.max) - P(m.min)}%`, background: FEEL_COLORS[feelLevel(m.avg)] }}
                  />
                  <div className="absolute left-1/2 h-3 w-3 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-[#0a2a4f] bg-white" style={{ bottom: `${P(m.avg)}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-1 flex gap-1">
            {months.map((m) => (
              <span key={m.m} className="min-w-0 flex-1 text-center text-[11px] text-sky-200">
                {mon(m.m).slice(0, 3)}
              </span>
            ))}
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">{S.byMonth}</caption>
              <thead>
                <tr className="border-b border-white/15 text-sky-200">
                  {S.cols.map((c, i) => (
                    <th key={c} scope="col" className={`py-2 pl-2 font-semibold first:pl-0 ${i ? "text-right" : ""} ${i === 2 || i === 3 ? "hidden min-[440px]:table-cell" : ""}`}>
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
                    <td className="whitespace-nowrap py-2 pl-2 text-right font-bold">
                      <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full" style={{ background: FEEL_COLORS[feelLevel(m.avg)] }} aria-hidden />
                      {n(m.avg)} °C
                    </td>
                    <td className="hidden py-2 pl-2 text-right text-sky-100 min-[440px]:table-cell">{n(m.min)}°</td>
                    <td className="hidden py-2 pl-2 text-right text-sky-100 min-[440px]:table-cell">{n(m.max)}°</td>
                    <td className="py-2 pl-2 text-right text-sky-100">{m.p20} %</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={card} aria-labelledby="s-feel">
          <h2 id="s-feel" className={h2}>
            <Thermometer width={22} height={22} aria-hidden className="text-amber-300" /> {S.feelTitle}
          </h2>
          <ul className="mt-3 grid gap-2">
            {S.feel.map((f, i) => (
              <li key={f.r} className="flex items-center gap-3 text-sm">
                <span className="w-20 shrink-0 rounded-md py-1 text-center font-bold text-[#0a2a4f]" style={{ background: FEEL_COLORS[i] }}>
                  {f.r}
                </span>
                <span>
                  <b>{f.n}.</b> <span className="text-sky-100">{f.d}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className={card} aria-labelledby="s-faq">
          <h2 id="s-faq" className={h2}>
            <HelpCircle width={22} height={22} aria-hidden className="text-sky-300" /> {S.faqTitle}
          </h2>
          <div className="mt-3 divide-y divide-white/10">
            {faq.map((f, i) => (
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

        <TravelLinks lang={lang} />
      </div>
      <Footer lang={lang} path={PATH} />
    </main>
  );
}
