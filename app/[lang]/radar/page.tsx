import type { Metadata } from "next";
import { ArrowLeft, BookOpen, HelpCircle } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { DICTS } from "@/lib/dict";
import { SITE_URL } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { RADAR, RADAR_PATH } from "@/lib/radar";
import Header from "@/components/header";
import Footer from "@/components/footer";
import HeroPhoto from "@/components/hero-photo";
import RadarMap from "@/components/radar-map";

type Props = { params: Promise<{ lang: string }> };
const PATH = RADAR_PATH;
/* Colores aproximados de la escala de RainViewer, de débil a muy fuerte */
const LEVEL_COLORS = ["#7fd4f5", "#1f8fe0", "#f5d90a", "#e83d24"];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Lang;
  return pageMeta(lang, PATH, RADAR[lang].title, RADAR[lang].description);
}

export default async function Radar({ params }: Props) {
  const lang = (await params).lang as Lang;
  const t = DICTS[lang];
  const R = RADAR[lang];
  const url = `${SITE_URL}/${lang}${PATH}`;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#page`,
        url,
        name: R.title,
        description: R.description,
        inLanguage: t.locale,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#beach` },
        breadcrumb: {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "MeteoPals", item: `${SITE_URL}/${lang}` },
            { "@type": "ListItem", position: 2, name: R.nav, item: url },
          ],
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        inLanguage: t.locale,
        mainEntity: R.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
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
          <h1 className="mt-1 text-[2.1rem] font-extrabold leading-[1.05] tracking-tight sm:text-5xl">{R.h1}</h1>
          <p className="mt-3 leading-relaxed text-sky-50">{R.intro}</p>
        </div>
      </div>

      <div className="mx-auto grid max-w-3xl gap-6 px-4 pt-2">
        <div>
          <RadarMap />
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-sky-100">
            <span className="font-semibold">{R.legend}:</span>
            {R.levels.map((l, i) => (
              <span key={l} className="flex items-center gap-1.5">
                <span aria-hidden className="inline-block h-3 w-5 rounded-sm" style={{ background: LEVEL_COLORS[i] }} /> {l}
              </span>
            ))}
          </div>
          <p className="mt-2 text-xs text-sky-200">
            {R.source}{" "}
            <a href="https://www.rainviewer.com/" className="underline hover:text-white">
              rainviewer.com
            </a>
          </p>
        </div>

        <section className={card} aria-labelledby="s-how">
          <h2 id="s-how" className={h2}>
            <BookOpen width={22} height={22} aria-hidden className="text-sky-300" /> {R.howTitle}
          </h2>
          {R.how.map((p, i) => (
            <p key={i} className="mt-3 leading-relaxed text-sky-50">
              {p}
            </p>
          ))}
          <a href={`/${lang}`} className="mt-3 inline-flex min-h-11 items-center gap-1 font-semibold text-amber-300 hover:text-amber-200">
            {t.ui.forecast} ›
          </a>
        </section>

        <section className={card} aria-labelledby="s-faq">
          <h2 id="s-faq" className={h2}>
            <HelpCircle width={22} height={22} aria-hidden className="text-sky-300" /> {R.faqTitle}
          </h2>
          <div className="mt-3 divide-y divide-white/10">
            {R.faq.map((f, i) => (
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
      </div>
      <Footer lang={lang} path={PATH} />
    </main>
  );
}
