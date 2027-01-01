import type { Metadata } from "next";
import type { Lang } from "@/lib/i18n";
import { DICTS } from "@/lib/dict";
import { SITE_URL } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import Weather from "@/components/weather";
import Guide from "@/components/guide";
import TravelLinks from "@/components/travel-links";
import Footer from "@/components/footer";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Lang;
  const t = DICTS[lang];
  return pageMeta(lang, "", t.meta.title, t.meta.description);
}

export default async function Home({ params }: Props) {
  const lang = (await params).lang as Lang;
  const t = DICTS[lang];
  const url = `${SITE_URL}/${lang}`;
  /* Datos estructurados: la web, la playa y las preguntas frecuentes */
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: "MeteoPals", inLanguage: t.locale },
      {
        "@type": "WebPage",
        "@id": `${url}#page`,
        url,
        name: t.meta.title,
        description: t.meta.description,
        inLanguage: t.locale,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#beach` },
      },
      {
        "@type": "Beach",
        "@id": `${SITE_URL}/#beach`,
        name: "Platja de Pals",
        geo: { "@type": "GeoCoordinates", latitude: 41.97, longitude: 3.205 },
        address: { "@type": "PostalAddress", addressLocality: "Pals", addressRegion: "Girona", addressCountry: "ES" },
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        inLanguage: t.locale,
        mainEntity: t.guide.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };
  return (
    <main className="min-h-dvh" style={{ paddingBottom: "max(4rem, env(safe-area-inset-bottom))" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <Weather />
      <div className="mx-auto mt-6 max-w-3xl px-4">
        <TravelLinks lang={lang} />
      </div>
      <Guide lang={lang} parts={["winds", "faq"]} />
      <Footer lang={lang} />
    </main>
  );
}
