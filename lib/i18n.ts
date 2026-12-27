/* Idiomas de la web. Cada uno tiene su propia dirección: /es, /ca, /en, /fr, /de, /nl */
export const LANGS = ["es", "ca", "en", "fr", "de", "nl"] as const;
export type Lang = (typeof LANGS)[number];
/* Idioma para quien no tiene el móvil en ninguno de los seis */
export const DEFAULT_LANG: Lang = "en";
export const isLang = (x: string): x is Lang => (LANGS as readonly string[]).includes(x);
/* Cookie con el idioma elegido a mano: el worker la lee al entrar en meteopals.com */
export const LANG_COOKIE = "meteopals_lang";
