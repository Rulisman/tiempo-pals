"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe, Info } from "lucide-react";
import { LANGS, LANG_COOKIE, type Lang } from "@/lib/i18n";
import { DICTS } from "@/lib/dict";
import { WIND_UNITS } from "@/lib/units";
import { usePrefs } from "./prefs";

export function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="shrink-0 drop-shadow">
      <rect width="64" height="64" rx="16" fill="#0a2a4f" />
      <circle cx="32" cy="27" r="12" fill="#fbbf24" />
      <path d="M6 42 q6.5 -5 13 0 t13 0 t13 0 t13 0 V64 H6 Z" fill="#38bdf8" />
      <path d="M6 50 q6.5 -5 13 0 t13 0 t13 0 t13 0 V64 H6 Z" fill="#0ea5e9" />
      <path d="M0 58 Q32 52 64 58 V64 H0 Z" fill="#f5deb3" />
    </svg>
  );
}

const focus = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-400";

/* path: "" en la portada, "/about" en la página de información */
export default function Header({ path = "" }: { path?: string }) {
  const { lang, t, unit, setUnit } = usePrefs();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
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
        <Logo />
        <span className="text-xl font-extrabold tracking-tight drop-shadow">
          Meteo<span className="text-amber-300">Pals</span>
        </span>
      </a>
      <div className="flex items-center gap-1.5">
        <div role="group" aria-label={t.nav.units} className="hidden rounded-full bg-[#0a2a4f]/55 p-1 backdrop-blur-md min-[400px]:flex">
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
        <div ref={box} className="relative">
          <button
            onClick={() => setOpen((x) => !x)}
            aria-expanded={open}
            aria-haspopup="true"
            aria-label={`${t.nav.language}: ${t.name}`}
            className={`flex min-h-11 cursor-pointer items-center gap-1 rounded-full bg-[#0a2a4f]/55 px-3 text-sm font-bold uppercase backdrop-blur-md transition hover:bg-[#0a2a4f]/75 ${focus}`}
          >
            <Globe width={16} height={16} aria-hidden />
            {lang}
            <ChevronDown width={14} height={14} aria-hidden className={open ? "rotate-180 transition" : "transition"} />
          </button>
          {open && (
            <div className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-2xl border border-white/15 bg-[#0d335f] p-1 shadow-2xl">
              <ul>
                {LANGS.map((l) => (
                  <li key={l}>
                    <a
                      href={`/${l}${path}`}
                      hrefLang={l}
                      lang={l}
                      onClick={() => choose(l)}
                      aria-current={l === lang ? "page" : undefined}
                      className={`flex min-h-11 items-center justify-between rounded-xl px-3 text-[15px] hover:bg-white/10 ${focus}`}
                    >
                      {DICTS[l].name}
                      {l === lang && <Check width={16} height={16} aria-hidden className="text-amber-300" />}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mt-1 border-t border-white/10 p-2 min-[400px]:hidden">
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
              <a href={`/${lang}/about`} className={`mt-1 flex min-h-11 items-center gap-2 rounded-xl border-t border-white/10 px-3 text-[15px] hover:bg-white/10 ${focus}`}>
                <Info width={16} height={16} aria-hidden /> {t.nav.about}
              </a>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
