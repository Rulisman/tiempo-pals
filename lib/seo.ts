import type { Metadata } from "next";
import { LANGS, type Lang } from "./i18n";
import { DICTS } from "./dict";
import { SITE_URL } from "./site";

/* Direcciones de una página en todos los idiomas, para las etiquetas hreflang */
export function alternates(lang: Lang, path = "", langs: readonly Lang[] = LANGS): Metadata["alternates"] {
  const languages: Record<string, string> = {};
  for (const l of langs) languages[DICTS[l].locale] = `${SITE_URL}/${l}${path}`;
  languages["x-default"] = path ? `${SITE_URL}/en${path}` : `${SITE_URL}/`;
  return { canonical: `${SITE_URL}/${lang}${path}`, languages };
}

export function pageMeta(lang: Lang, path: string, title: string, description: string, langs: readonly Lang[] = LANGS): Metadata {
  const t = DICTS[lang];
  return {
    title,
    description,
    alternates: alternates(lang, path, langs),
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "MeteoPals",
      url: `${SITE_URL}/${lang}${path}`,
      locale: t.ogLocale,
      alternateLocale: langs.filter((l) => l !== lang).map((l) => DICTS[l].ogLocale),
      images: [{ url: `${SITE_URL}/${lang}/og.png`, width: 1200, height: 630, alt: t.ui.h1 }],
    },
    twitter: { card: "summary_large_image", title, description, images: [`${SITE_URL}/${lang}/og.png`] },
  };
}
