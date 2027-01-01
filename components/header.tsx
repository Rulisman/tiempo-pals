"use client";

import { useEffect, useRef, useState } from "react";
import { BarChart3, Check, ChevronDown, CloudRain, Droplets, Globe, Home, Info, MapPin, Menu, Wind, X } from "lucide-react";
import { NAUTIC } from "@/lib/nautic";
import { RADAR } from "@/lib/radar";
import { SECTIONS } from "@/lib/sections";
import { LANGS, LANG_COOKIE, type Lang } from "@/lib/i18n";
import { DICTS } from "@/lib/dict";
import { WIND_UNITS } from "@/lib/units";
import { usePrefs } from "./prefs";

export function Logo({ size = 34 }: { size?: number }) {
  /* Sol detrás de las Illes Medes (Meda Gran, Meda Petita y el Carall Bernat), mar y arena */
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="shrink-0 drop-shadow">
      <defs>
        <clipPath id="mp-logo">
          <rect width="64" height="64" rx="16" />
        </clipPath>
      </defs>
      <g clipPath="url(#mp-logo)">
        <rect width="64" height="64" fill="#1d5fa8" />
        <circle cx="38" cy="24" r="11" fill="#fbbf24" />
        <path d="M12 40 C15 33 19 29 23 29 C26 29 28 32 30 35 C31 33 33 32 35 33 C37 34 39 37 40 40 Z" fill="#0a2a4f" />
        <path d="M42 40 L44.5 33 L46 36 L48 40 Z" fill="#0a2a4f" />
        <path d="M49 40 Q51.5 37 54 40 Z" fill="#0a2a4f" />
        <rect y="40" width="64" height="16" fill="#38bdf8" />
        <path d="M0 46 q8 -4 16 0 t16 0 t16 0 t16 0 V58 H0 Z" fill="#0ea5e9" />
        <path d="M0 55 Q32 50 64 55 V64 H0 Z" fill="#f5deb3" />
      </g>
    </svg>
  );
}

const btn = `flex min-h-11 cursor-pointer items-center rounded-full bg-[#0a2a4f]/55 backdrop-blur-md transition hover:bg-[#0a2a4f]/75 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-400`;
const panel = "absolute right-0 top-full mt-2 w-60 overflow-hidden rounded-2xl border border-white/15 bg-[#0d335f] p-1 shadow-2xl";
const item = "flex min-h-11 items-center rounded-xl px-3 text-[15px] hover:bg-white/10 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-400";

const MENU: Record<Lang, string> = { es: "Menú", ca: "Menú", en: "Menu", fr: "Menu", de: "Menü", nl: "Menu" };

const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-400";

/* path: "" en la portada, "/about" en la página de información */
/* only: idiomas en los que existe la página; los demás llevan a su portada */
export default function Header({ path = "", only }: { path?: string; only?: readonly Lang[] }) {
  const { lang, t, unit, setUnit } = usePrefs();
  const [open, setOpen] = useState<null | "lang" | "menu">(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const choose = (l: Lang) => {
    document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax; secure`;
  };

  return (
    <header className="relative z-20 flex items-center justify-between gap-2">
      <a href={`/${lang}`} className={`flex min-h-11 items-center gap-2 rounded-xl ${focus}`} aria-label={`MeteoPals · ${t.nav.home}`}>
        <Logo size={38} />
        <span className="text-xl font-extrabold tracking-tight drop-shadow">
          Meteo<span className="text-amber-300">Pals</span>
        </span>
      </a>
      <div className="flex items-center gap-1.5">
        <div role="group" aria-label={t.nav.units} className="hidden rounded-full bg-[#0a2a4f]/55 p-1 backdrop-blur-md min-[460px]:flex">
          {WIND_UNITS.map((u) => (
            <button
              key={u}
              onClick={() => setUnit(u)}
              aria-pressed={unit === u}
              title={t.nav.unitNames[u]}
              className={`min-h-9 cursor-pointer rounded-full px-2.5 text-xs font-bold transition ${focus} ${
                unit === u ? "bg-white text-[#0a2a4f]" : "text-sky-50 hover:bg-white/15"
              }`}
            >
              {u === "kmh" ? t.nav.unitNames.kmh : u === "kn" ? "kn" : "Bft"}
            </button>
          ))}
        </div>
        <div ref={box} className="relative flex items-center gap-1.5">
          <button
            onClick={() => setOpen((x) => (x === "lang" ? null : "lang"))}
            aria-expanded={open === "lang"}
            aria-haspopup="true"
            aria-label={`${t.nav.language}: ${t.name}`}
            className={`${btn} gap-1 px-3 text-sm font-bold uppercase`}
          >
            <Globe width={16} height={16} aria-hidden />
            {lang}
            <ChevronDown width={14} height={14} aria-hidden className={open === "lang" ? "rotate-180 transition" : "transition"} />
          </button>
          <button
            onClick={() => setOpen((x) => (x === "menu" ? null : "menu"))}
            aria-expanded={open === "menu"}
            aria-haspopup="true"
            aria-label={MENU[lang]}
            className={`${btn} w-11 justify-center`}
          >
            {open === "menu" ? <X width={20} height={20} aria-hidden /> : <Menu width={20} height={20} aria-hidden />}
          </button>

          {open === "lang" && (
            <div className={panel}>
              <ul>
                {LANGS.map((l) => (
                  <li key={l}>
                    <a
                      href={only && !only.includes(l) ? `/${l}` : `/${l}${path}`}
                      hrefLang={l}
                      lang={l}
                      onClick={() => choose(l)}
                      aria-current={l === lang ? "page" : undefined}
                      className={item}
                    >
                      {DICTS[l].name}
                      {l === lang && <Check width={16} height={16} aria-hidden className="ml-auto text-amber-300" />}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {open === "menu" && (
            <nav className={panel} aria-label={MENU[lang]}>
              <ul>
                {[
                  { href: `/${lang}`, I: Home, label: t.nav.home, here: path === "" },
                  { href: `/${lang}/radar`, I: CloudRain, label: RADAR[lang].nav, here: path === "/radar" },
                  { href: `/${lang}/sea-temperature`, I: Droplets, label: t.sea.nav, here: path === "/sea-temperature" },
                  { href: `/${lang}/kitesurf-windsurf`, I: Wind, label: NAUTIC[lang].nav, here: path === "/kitesurf-windsurf" },
                  { href: `/${lang}/beach`, I: MapPin, label: SECTIONS[lang].beach.nav, here: path === "/beach" },
                  { href: `/${lang}/weather-history`, I: BarChart3, label: SECTIONS[lang].history.nav, here: path === "/weather-history" },
                  { href: `/${lang}/about`, I: Info, label: t.nav.about, here: path === "/about" },
                ].map(({ href, I, label, here }) => (
                  <li key={href}>
                    <a href={href} aria-current={here ? "page" : undefined} className={`${item} gap-2 ${here ? "bg-white/10 font-bold" : ""}`}>
                      <I width={16} height={16} aria-hidden className="text-sky-300" /> {label}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mt-1 border-t border-white/10 p-2 min-[460px]:hidden">
                <div className="mb-1 text-xs text-sky-200">{t.nav.units}</div>
                <div className="flex gap-1" role="group" aria-label={t.nav.units}>
                  {WIND_UNITS.map((u) => (
                    <button
                      key={u}
                      onClick={() => setUnit(u)}
                      aria-pressed={unit === u}
                      className={`min-h-10 flex-1 cursor-pointer rounded-xl text-xs font-bold ${focus} ${unit === u ? "bg-white text-[#0a2a4f]" : "bg-white/10"}`}
                    >
                      {t.nav.unitNames[u]}
                    </button>
                  ))}
                </div>
              </div>
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
