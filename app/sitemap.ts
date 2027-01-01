import type { MetadataRoute } from "next";
import { LASTMOD, SITE_URL } from "@/lib/site";
import { LANGS } from "@/lib/i18n";
import { DICTS } from "@/lib/dict";
import { SLUGS, TRAVEL_LANGS } from "@/lib/travel";

export const dynamic = "force-static";

/* Cada página en los seis idiomas, con sus equivalencias (hreflang) */
export default function sitemap(): MetadataRoute.Sitemap {
  /* Páginas de viaje: los 12 meses y la guía */
  const travel = SLUGS.flatMap((slug) => {
    const languages = Object.fromEntries(TRAVEL_LANGS.map((l) => [DICTS[l].locale, `${SITE_URL}/${l}/${slug}`]));
    return TRAVEL_LANGS.map((l) => ({
      url: `${SITE_URL}/${l}/${slug}`,
      lastModified: LASTMOD.travel,
      changeFrequency: "monthly" as const,
      priority: 0.8,
      alternates: { languages },
    }));
  });
  const main = (["", "/radar", "/sea-temperature", "/kitesurf-windsurf", "/beach", "/weather-history", "/about"] as const).flatMap((path) => {
    const languages = Object.fromEntries(LANGS.map((l) => [DICTS[l].locale, `${SITE_URL}/${l}${path}`]));
    return LANGS.map((l) => ({
      url: `${SITE_URL}/${l}${path}`,
      lastModified: path ? LASTMOD[path] : LASTMOD.home,
      changeFrequency: path === "/about" ? ("monthly" as const) : ("daily" as const),
      priority: path === "/about" ? 0.4 : path ? 0.8 : 1,
      alternates: { languages },
    }));
  });
  return [...main, ...travel];
}
