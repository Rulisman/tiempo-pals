import { LANGS, type Lang } from "@/lib/i18n";
import { NAUTIC } from "@/lib/nautic";
import { RADAR } from "@/lib/radar";
import { SECTIONS } from "@/lib/sections";
import { DICTS } from "@/lib/dict";
import { Logo } from "./header";

/* Pie común. Los enlaces a los otros idiomas ayudan a Google a encontrar cada versión. */
export default function Footer({ lang, path = "", only }: { lang: Lang; path?: string; only?: readonly Lang[] }) {
  const t = DICTS[lang];
  const link = "underline underline-offset-2 hover:text-white";
  return (
    <footer className="mx-auto mt-12 max-w-3xl border-t border-white/10 px-4 pb-14 pt-8 text-xs text-sky-200">
      <p className="text-sm font-semibold text-white">{t.footer.disclaimer}</p>
      <p className="mt-2">
        {t.footer.dataFrom}{" "}
        <a href="https://open-meteo.com/" target="_blank" rel="noopener" className={link}>
          Open-Meteo.com
        </a>{" "}
        ({t.footer.license}{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener license" className={link}>
          CC BY 4.0
        </a>
        ). {t.footer.waterNote}
      </p>
      <nav aria-label={t.footer.otherLangs} className="mt-5">
        <div className="mb-1 font-semibold text-sky-100">{t.footer.otherLangs}</div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          {LANGS.map((l) => (
            <li key={l}>
              <a href={only && !only.includes(l) ? `/${l}` : `/${l}${path}`} hrefLang={l} lang={l} aria-current={l === lang ? "page" : undefined} className={l === lang ? "font-bold text-white" : link}>
                {DICTS[l].name}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-6 flex items-center justify-between gap-3">
        <a href={`/${lang}`} className="flex items-center gap-2 text-sm font-bold text-white">
          <Logo size={24} /> MeteoPals
        </a>
        <span className="flex flex-wrap justify-end gap-x-4 gap-y-1">
          <a href={`/${lang}/sea-temperature`} className={link}>
            {t.sea.nav}
          </a>
          <a href={`/${lang}/radar`} className={link}>
            {RADAR[lang].nav}
          </a>
          <a href={`/${lang}/kitesurf-windsurf`} className={link}>
            {NAUTIC[lang].nav}
          </a>
          <a href={`/${lang}/beach`} className={link}>
            {SECTIONS[lang].beach.nav}
          </a>
          <a href={`/${lang}/weather-history`} className={link}>
            {SECTIONS[lang].history.nav}
          </a>
          <a href={`/${lang}/about`} className={link}>
            {t.nav.about}
          </a>
        </span>
      </div>
    </footer>
  );
}
