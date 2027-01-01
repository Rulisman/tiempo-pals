import { ArrowLeft } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { DICTS } from "@/lib/dict";
import { SITE_URL } from "@/lib/site";
import Header from "@/components/header";
import Footer from "@/components/footer";
import HeroPhoto from "@/components/hero-photo";

/* Página sencilla: cabecera con foto, título, entradilla y contenido. Para «Histórico» y «La playa» */
export default function SimplePage({ lang, path, nav, title, description, h1, intro, children }: {
  lang: Lang;
  path: string;
  nav: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  children: React.ReactNode;
}) {
  const t = DICTS[lang];
  const url = `${SITE_URL}/${lang}${path}`;
  const ld = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#page`,
    url,
    name: title,
    description,
    inLanguage: t.locale,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#beach` },
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "MeteoPals", item: `${SITE_URL}/${lang}` },
        { "@type": "ListItem", position: 2, name: nav, item: url },
      ],
    },
  };
  return (
    <main className="min-h-dvh" style={{ paddingBottom: "max(4rem, env(safe-area-inset-bottom))" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <div className="relative overflow-hidden bg-gradient-to-b from-[#1d5fa8] via-[#1b6fb3] to-[#0a2a4f]" style={{ paddingTop: "env(safe-area-inset-top)" }}>
        <HeroPhoto alt={t.meta.photoAlt} />
        <div className="relative mx-auto max-w-3xl px-4 pb-6 pt-4">
          <Header path={path} />
          <a href={`/${lang}`} className="mt-6 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-sky-100 hover:text-white">
            <ArrowLeft width={16} height={16} aria-hidden /> {t.nav.home}
          </a>
          <h1 className="mt-1 text-[2.1rem] font-extrabold leading-[1.05] tracking-tight sm:text-5xl">{h1}</h1>
          <p className="mt-3 leading-relaxed text-sky-50">{intro}</p>
        </div>
      </div>
      {children}
      <Footer lang={lang} path={path} />
    </main>
  );
}
