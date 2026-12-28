import type { Metadata } from "next";
import { ArrowLeft, CalendarDays, Droplets, Sun, Wind } from "lucide-react";
import { ABOUT_EXTRA, ABOUT_UPDATED } from "@/lib/about-extra";
import { NAUTIC } from "@/lib/nautic";
import { GUIDE, guidePage, isTravelLang } from "@/lib/travel";
import type { Lang } from "@/lib/i18n";
import { DICTS } from "@/lib/dict";
import { pageMeta } from "@/lib/seo";
import Header from "@/components/header";
import Footer from "@/components/footer";
import HeroPhoto from "@/components/hero-photo";


type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Lang;
  const t = DICTS[lang];
  return pageMeta(lang, "/about", t.meta.aboutTitle, t.meta.aboutDescription);
}

export default async function About({ params }: Props) {
  const lang = (await params).lang as Lang;
  const t = DICTS[lang];
  const X = ABOUT_EXTRA[lang];
  /* Secciones de siempre, con el texto de unidades al día y las nuevas detrás del veredicto */
  const base = t.about.sections.map((s, i) => (i === 2 ? { ...s, p: [X.units] } : s));
  const sections = [...base.slice(0, 2), ...X.sections.slice(0, 3), ...base.slice(2, 4), X.sections[3], ...base.slice(4)];
  const date = new Intl.DateTimeFormat(t.locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${ABOUT_UPDATED}T12:00`));
  const what = [
    { href: `/${lang}`, I: Sun, title: t.nav.home, d: X.what.home },
    { href: `/${lang}/sea-temperature`, I: Droplets, title: t.sea.nav, d: X.what.sea },
    { href: `/${lang}/kitesurf-windsurf`, I: Wind, title: NAUTIC[lang].nav, d: X.what.kite },
    ...(isTravelLang(lang) ? [{ href: `/${lang}/${GUIDE}`, I: CalendarDays, title: guidePage(lang).h1, d: X.what.guide }] : []),
  ];
  return (
    <main className="min-h-dvh" style={{ paddingBottom: "max(4rem, env(safe-area-inset-bottom))" }}>
      <div className="relative overflow-hidden bg-gradient-to-b from-[#1d5fa8] via-[#1b6fb3] to-[#0a2a4f]" style={{ paddingTop: "env(safe-area-inset-top)" }}>
        <HeroPhoto alt={t.meta.photoAlt} />
        <div className="relative mx-auto max-w-3xl px-4 pb-8 pt-4">
          <Header path="/about" />
          <a href={`/${lang}`} className="mt-6 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-sky-100 hover:text-white">
            <ArrowLeft width={16} height={16} aria-hidden /> {t.nav.home}
          </a>
          <h1 className="mt-1 text-4xl font-extrabold tracking-tight">{t.about.h1}</h1>
          <p className="mt-3 text-lg leading-relaxed text-sky-50">{t.about.intro}</p>
        </div>
      </div>
      <div className="mx-auto grid max-w-3xl gap-6 px-4 pt-6">
        <section className="rounded-3xl border border-white/10 bg-white/5 p-5" aria-labelledby="s-what">
          <h2 id="s-what" className="text-xl font-bold">
            {X.whatTitle}
          </h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {what.map(({ href, I, title, d }) => (
              <li key={href}>
                <a href={href} className="flex h-full gap-3 rounded-2xl bg-white/5 p-3 transition hover:bg-white/10">
                  <I width={20} height={20} aria-hidden className="mt-0.5 shrink-0 text-amber-300" />
                  <span>
                    <b className="block">{title} ›</b>
                    <span className="text-sm leading-snug text-sky-100">{d}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
        {sections.map((s) => (
          <section key={s.h} className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <h2 className="text-xl font-bold">{s.h}</h2>
            {s.p.map((p, i) => (
              <p key={i} className={`leading-relaxed text-sky-50 ${p.startsWith("•") ? "mt-1.5 pl-2" : "mt-3"}`}>
                {p}
              </p>
            ))}
          </section>
        ))}
        <p className="text-center text-xs text-sky-300">{X.updated(date)}</p>
      </div>
      <Footer lang={lang} path="/about" />
    </main>
  );
}
