import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CloudRain, Droplets, HelpCircle, Luggage, Moon, Sun, Waves, Wind, Users } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { DICTS } from "@/lib/dict";
import { SITE_URL } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { GUIDE, MONTHS, SLUGS, TRAVEL_LANGS, climate, guidePage, isTravelLang, monthOfSlug, monthPage, travel } from "@/lib/travel";
import Header from "@/components/header";
import Footer from "@/components/footer";
import HeroPhoto from "@/components/hero-photo";


type Props = { params: Promise<{ lang: string; slug: string }> };
export const dynamicParams = false;

export async function generateStaticParams() {
  return TRAVEL_LANGS.flatMap((lang) => SLUGS.map((slug) => ({ lang, slug })));
}

const resolve = async (params: Props["params"]) => {
  const { lang, slug } = await params;
  if (!isTravelLang(lang) || !(SLUGS as readonly string[]).includes(slug)) notFound();
  return { lang, slug };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await resolve(params);
  const p = travel(lang).pages[slug];
  return pageMeta(lang, `/${slug}`, p.title, p.description, TRAVEL_LANGS);
}

const SECTION_ICON = { sea: Waves, wind: Wind, who: Users } as const;

export default async function TravelPage({ params }: Props) {
  const { lang, slug } = await resolve(params);
  const t = DICTS[lang as Lang];
  const L = travel(lang).labels;
  const month = monthOfSlug(slug);
  const guide = guidePage(lang);
  const page = month ? monthPage(lang, month) : guide;
  const nf = new Intl.NumberFormat(t.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const deg = (v: number) => `${nf.format(v)} °C`;
  const pct = (v: number) => new Intl.NumberFormat(t.locale, { style: "percent" }).format(v / 100);
  const url = `${SITE_URL}/${lang}/${slug}`;
  const crumbs = [
    { name: "MeteoPals", item: `${SITE_URL}/${lang}` },
    ...(month ? [{ name: guide.h1, item: `${SITE_URL}/${lang}/${GUIDE}` }] : []),
    { name: page.h1, item: url },
  ];
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.item })),
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        inLanguage: t.locale,
        mainEntity: page.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };
  const card = "rounded-3xl border border-white/10 bg-white/5 p-5";
  const h2 = "flex items-center gap-2 text-2xl font-bold";
  const pill = "flex min-h-11 items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 font-semibold transition hover:bg-white/20";
  const mi = month ? MONTHS.indexOf(month) : -1;
  /* El año da la vuelta: antes de enero va diciembre, y después de diciembre, enero */
  const prev = mi >= 0 ? MONTHS[(mi + MONTHS.length - 1) % MONTHS.length] : null;
  const next = mi >= 0 ? MONTHS[(mi + 1) % MONTHS.length] : null;

  return (
    <main className="min-h-dvh" style={{ paddingBottom: "max(4rem, env(safe-area-inset-bottom))" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <div className="relative overflow-hidden bg-gradient-to-b from-[#1d5fa8] via-[#1b6fb3] to-[#0a2a4f]" style={{ paddingTop: "env(safe-area-inset-top)" }}>
        <HeroPhoto alt={t.meta.photoAlt} />
        <div className="relative mx-auto max-w-3xl px-4 pb-6 pt-4">
          <Header path={`/${slug}`} only={TRAVEL_LANGS} />
          <nav aria-label="Breadcrumb" className="mt-6 text-sm text-sky-100">
            <a href={month ? `/${lang}/${GUIDE}` : `/${lang}`} className="inline-flex min-h-11 items-center gap-1 font-semibold hover:text-white">
              <ArrowLeft width={16} height={16} aria-hidden /> {month ? guide.h1 : L.live}
            </a>
          </nav>
          <h1 className="mt-1 text-[2.1rem] font-extrabold leading-[1.05] tracking-tight sm:text-5xl">{page.h1}</h1>
          <p className="mt-3 text-lg leading-relaxed text-sky-50">{page.intro}</p>
          {month && (
            <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(
                [
                  [Sun, L.tbl[1], deg(climate(month).mx)],
                  [Moon, L.tbl[2], deg(climate(month).mn)],
                  [Droplets, L.tbl[3], deg(climate(month).sea)],
                  [CloudRain, L.tbl[4], `${climate(month).mm} mm`],
                ] as const
              ).map(([I, label, v]) => (
                <li key={label} className="rounded-3xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                  <div className="flex items-center gap-1.5 text-sm text-sky-100">
                    <I width={16} height={16} aria-hidden /> {label}
                  </div>
                  <div className="mt-1 text-2xl font-extrabold">{v}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mx-auto grid max-w-3xl gap-6 px-4 pt-6">
        {month &&
          monthPage(lang, month).sections.map((s) => {
            const I = SECTION_ICON[s.id as keyof typeof SECTION_ICON] ?? Sun;
            return (
              <section key={s.id} className={card} aria-labelledby={`s-${s.id}`}>
                <h2 id={`s-${s.id}`} className={h2}>
                  <I width={22} height={22} aria-hidden className="text-sky-300" /> {s.heading}
                </h2>
                <p className="mt-3 leading-relaxed text-sky-50">{s.text}</p>
                {s.id === "sea" && (
                  <a href={`/${lang}/sea-temperature`} className="mt-3 inline-flex min-h-11 items-center gap-1 font-semibold text-amber-300 hover:text-amber-200">
                    {t.sea.nav} <ArrowRight width={16} height={16} aria-hidden />
                  </a>
                )}
              </section>
            );
          })}

        {month && (
          <section className={card} aria-labelledby="s-pack">
            <h2 id="s-pack" className={h2}>
              <Luggage width={22} height={22} aria-hidden className="text-amber-300" /> {monthPage(lang, month).packing.heading}
            </h2>
            <ul className="mt-3 grid gap-2">
              {monthPage(lang, month).packing.items.map((x) => (
                <li key={x} className="flex gap-2 leading-relaxed text-sky-50">
                  <span aria-hidden className="text-amber-300">✓</span> {x}
                </li>
              ))}
            </ul>
          </section>
        )}

        {!month && (
          <>
            <section className={`${card} min-w-0`} aria-labelledby="s-table">
              <h2 id="s-table" className="sr-only">
                {guide.title}
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <caption className="sr-only">{guide.title}</caption>
                  <thead>
                    <tr className="border-b border-white/15 text-sky-200">
                      {L.tbl.map((c, i) => (
                        <th key={c} scope="col" className={`py-2 pl-2 align-bottom font-semibold first:pl-0 ${i ? "text-right" : ""}`}>
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {MONTHS.map((m, i) => {
                      const c = climate(m);
                      return (
                        <tr key={m} className="border-b border-white/5">
                          <th scope="row" className="py-2 font-semibold">
                            <a href={`/${lang}/weather-${m}`} className="underline underline-offset-2 hover:text-amber-300">
                              {L.m[i]}
                            </a>
                          </th>
                          <td className="whitespace-nowrap py-2 pl-2 text-right font-bold">{deg(c.mx)}</td>
                          <td className="whitespace-nowrap py-2 pl-2 text-right">{deg(c.mn)}</td>
                          <td className="whitespace-nowrap py-2 pl-2 text-right font-bold text-sky-200">{deg(c.sea)}</td>
                          <td className="whitespace-nowrap py-2 pl-2 text-right">{c.mm} mm</td>
                          <td className="py-2 pl-2 text-right">{c.rd}</td>
                          <td className="py-2 pl-2 text-right">{pct(c.g55)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            <section className={card} aria-labelledby="s-plans">
              <h2 id="s-plans" className={h2}>
                <Sun width={22} height={22} aria-hidden className="text-amber-300" /> {L.plan[0]}
              </h2>
              <dl className="mt-3 divide-y divide-white/10">
                {guide.plans.map((p) => (
                  <div key={p.plan} className="grid gap-1 py-3 sm:grid-cols-[1fr_1fr_2fr] sm:gap-3">
                    <dt className="font-semibold">{p.plan}</dt>
                    <dd className="font-bold text-amber-300">
                      <span className="sr-only">{L.plan[1]}: </span>
                      {p.months}
                    </dd>
                    <dd className="text-sky-100">
                      <span className="sr-only">{L.plan[2]}: </span>
                      {p.why}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className={card}>
              <p className="leading-relaxed">{guide.closing}</p>
              <a href={`/${lang}`} className="mt-3 flex min-h-11 items-center justify-between rounded-2xl bg-amber-300 px-4 font-bold text-[#0a2a4f] transition hover:bg-amber-200">
                {L.live} <ArrowRight width={18} height={18} aria-hidden />
              </a>
            </section>
          </>
        )}

        <section className={card} aria-labelledby="s-faq">
          <h2 id="s-faq" className={h2}>
            <HelpCircle width={22} height={22} aria-hidden className="text-sky-300" /> {L.faq}
          </h2>
          <div className="mt-3 divide-y divide-white/10">
            {page.faq.map((f, i) => (
              <details key={i} className="group py-3" open={i === 0}>
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-semibold">
                  <h3>{f.q}</h3>
                  <span aria-hidden className="text-xl text-sky-300 transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-1 leading-relaxed text-sky-100">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-sky-200">{L.src}</p>
        </section>

        <nav aria-label={guide.h1} className="grid gap-2 sm:grid-cols-2">
          {prev && (
            <a href={`/${lang}/weather-${prev}`} className={pill}>
              <ArrowLeft width={16} height={16} aria-hidden /> {L.m[MONTHS.indexOf(prev)]}
            </a>
          )}
          {next && (
            <a href={`/${lang}/weather-${next}`} className={`${pill} justify-end sm:col-start-2`}>
              {L.m[MONTHS.indexOf(next)]} <ArrowRight width={16} height={16} aria-hidden />
            </a>
          )}
          {month && (
            <a href={`/${lang}/${GUIDE}`} className={pill}>
              {guide.h1}
            </a>
          )}
          {!month &&
            MONTHS.map((m, i) => (
              <a key={m} href={`/${lang}/weather-${m}`} className={pill}>
                {monthPage(lang, m).h1}
              </a>
            ))}
          <a href={`/${lang}/sea-temperature`} className={pill}>
            <Droplets width={16} height={16} aria-hidden /> {t.sea.nav}
          </a>
          <a href={`/${lang}`} className={pill}>
            <Sun width={16} height={16} aria-hidden /> {L.live}
          </a>
        </nav>
      </div>
      <Footer lang={lang as Lang} path={`/${slug}`} only={TRAVEL_LANGS} />
    </main>
  );
}

