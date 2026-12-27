import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { LANGS } from "@/lib/i18n";
import { DICTS } from "@/lib/dict";

export const dynamic = "force-static";

/* Cada página en los seis idiomas, con sus equivalencias (hreflang) */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return (["", "/sea-temperature", "/about"] as const).flatMap((path) => {
    const languages = Object.fromEntries(LANGS.map((l) => [DICTS[l].locale, `${SITE_URL}/${l}${path}`]));
    return LANGS.map((l) => ({
      url: `${SITE_URL}/${l}${path}`,
      lastModified: now,
      changeFrequency: path === "/about" ? ("monthly" as const) : ("daily" as const),
      priority: path === "/about" ? 0.4 : path ? 0.8 : 1,
      alternates: { languages },
    }));
  });
}
