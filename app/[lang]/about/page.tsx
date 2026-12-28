import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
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
        {t.about.sections.map((s) => (
          <section key={s.h} className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <h2 className="text-xl font-bold">{s.h}</h2>
            {s.p.map((p, i) => (
              <p key={i} className={`leading-relaxed text-sky-50 ${p.startsWith("•") ? "mt-1.5 pl-2" : "mt-3"}`}>
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>
      <Footer lang={lang} path="/about" />
    </main>
  );
}
