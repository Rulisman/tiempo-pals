"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { usePrefs } from "./prefs";

const LABEL = { es: "Volver arriba", ca: "Tornar a dalt", en: "Back to top", fr: "Retour en haut", de: "Nach oben", nl: "Naar boven" } as const;

/* Botón flotante para volver arriba: aparece tras bajar más de una pantalla y media */
export default function BackToTop() {
  const { lang } = usePrefs();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > window.innerHeight * 1.5);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const up = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };
  return (
    <button
      onClick={up}
      aria-label={LABEL[lang]}
      title={LABEL[lang]}
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
      className={`fixed right-4 z-40 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#0a2a4f]/85 text-white shadow-xl backdrop-blur-md transition duration-300 hover:bg-[#0a2a4f] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-400 active:scale-95 ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
      style={{ bottom: "max(1.25rem, calc(env(safe-area-inset-bottom) + 0.75rem))" }}
    >
      <ArrowUp width={22} height={22} aria-hidden />
    </button>
  );
}
