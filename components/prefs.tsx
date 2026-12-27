"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Lang } from "@/lib/i18n";
import { DICTS, type Dict } from "@/lib/dict";
import { UNIT_KEY, WIND_UNITS, windValue, type WindUnit } from "@/lib/units";

type Prefs = {
  lang: Lang;
  t: Dict;
  unit: WindUnit;
  setUnit: (u: WindUnit) => void;
  /* Viento con unidad, p. ej. «24 km/h», «13 kn», «4 Bft» */
  wind: (kmh: number) => string;
  windV: (kmh: number) => string;
  uLabel: string;
  /* Número con los decimales y el separador de cada idioma */
  num: (v: number, dec?: number) => string;
};

const Ctx = createContext<Prefs | null>(null);

export function PrefsProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const [unit, setU] = useState<WindUnit>("kmh");
  useEffect(() => {
    try {
      const u = localStorage.getItem(UNIT_KEY) as WindUnit | null;
      if (u && WIND_UNITS.includes(u)) setU(u);
    } catch {}
  }, []);
  const setUnit = useCallback((u: WindUnit) => {
    setU(u);
    try {
      localStorage.setItem(UNIT_KEY, u);
    } catch {}
  }, []);
  const value = useMemo<Prefs>(() => {
    const t = DICTS[lang];
    const uLabel = unit === "kmh" ? t.nav.unitNames.kmh : unit === "kn" ? "kn" : "Bft";
    const fmts = new Map<number, Intl.NumberFormat>();
    const num = (v: number, dec = 1) => {
      if (v == null || Number.isNaN(v)) return "–";
      let f = fmts.get(dec);
      if (!f) {
        f = new Intl.NumberFormat(t.locale, { minimumFractionDigits: dec, maximumFractionDigits: dec });
        fmts.set(dec, f);
      }
      return f.format(v);
    };
    return {
      lang,
      t,
      unit,
      setUnit,
      uLabel,
      windV: (kmh) => windValue(kmh, unit),
      wind: (kmh) => `${windValue(kmh, unit)} ${uLabel}`,
      num,
    };
  }, [lang, unit, setUnit]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePrefs() {
  const p = useContext(Ctx);
  if (!p) throw new Error("usePrefs fuera de PrefsProvider");
  return p;
}
