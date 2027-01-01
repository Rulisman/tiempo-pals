/* Traducción exacta de las frases habituales de los avisos de AEMET (que solo se publican en castellano).
   Si el texto tiene alguna frase que no se reconoce, devuelve null y el servidor usa la traducción automática. */

export type TrLang = "ca" | "en" | "fr" | "de" | "nl";
export const TR_LANGS: TrLang[] = ["ca", "en", "fr", "de", "nl"];

const DIR_KEYS = ["noroeste", "nordeste", "noreste", "suroeste", "sudoeste", "sureste", "sudeste", "norte", "sur", "este", "oeste"] as const;
type DirKey = (typeof DIR_KEYS)[number];
const canon = (d: string): "n" | "s" | "e" | "w" | "nw" | "ne" | "sw" | "se" =>
  (({ norte: "n", sur: "s", este: "e", oeste: "w", noroeste: "nw", nordeste: "ne", noreste: "ne", suroeste: "sw", sudoeste: "sw", sureste: "se", sudeste: "se" }) as Record<DirKey, string>)[d as DirKey] as "n";

const DIR: Record<TrLang, Record<string, string>> = {
  ca: { n: "nord", s: "sud", e: "est", w: "oest", nw: "nord-oest", ne: "nord-est", sw: "sud-oest", se: "sud-est" },
  en: { n: "north", s: "south", e: "east", w: "west", nw: "north-west", ne: "north-east", sw: "south-west", se: "south-east" },
  fr: { n: "nord", s: "sud", e: "est", w: "ouest", nw: "nord-ouest", ne: "nord-est", sw: "sud-ouest", se: "sud-est" },
  de: { n: "Nord", s: "Süd", e: "Ost", w: "West", nw: "Nordwest", ne: "Nordost", sw: "Südwest", se: "Südost" },
  nl: { n: "noorden", s: "zuiden", e: "oosten", w: "westen", nw: "noordwesten", ne: "noordoosten", sw: "zuidwesten", se: "zuidoosten" },
};
/* «el norte / la zona norte» como sustantivo */
const AREA: Record<TrLang, Record<string, string>> = {
  ca: { n: "el nord", s: "el sud", e: "l'est", w: "l'oest" },
  en: { n: "the north", s: "the south", e: "the east", w: "the west" },
  fr: { n: "le nord", s: "le sud", e: "l'est", w: "l'ouest" },
  de: { n: "den Norden", s: "den Süden", e: "den Osten", w: "den Westen" },
  nl: { n: "het noorden", s: "het zuiden", e: "het oosten", w: "het westen" },
};
const HALF: Record<TrLang, Record<string, string>> = {
  ca: { n: "afectant la meitat nord", s: "afectant la meitat sud", e: "afectant la meitat est", w: "afectant la meitat oest" },
  en: { n: "affecting the northern half", s: "affecting the southern half", e: "affecting the eastern half", w: "affecting the western half" },
  fr: { n: "touchant la moitié nord", s: "touchant la moitié sud", e: "touchant la moitié est", w: "touchant la moitié ouest" },
  de: { n: "in der nördlichen Hälfte", s: "in der südlichen Hälfte", e: "in der östlichen Hälfte", w: "in der westlichen Hälfte" },
  nl: { n: "in de noordelijke helft", s: "in de zuidelijke helft", e: "in de oostelijke helft", w: "in de westelijke helft" },
};

const vowel = (s: string) => /^[aeiouàèéíòóú]/i.test(s);
/* «del norte y noroeste» en cada idioma */
function fromDirs(l: TrLang, a: string, b?: string) {
  const A = DIR[l][canon(a)];
  const B = b ? DIR[l][canon(b)] : "";
  switch (l) {
    case "ca": return `${vowel(A) ? "de l'" : "del "}${A}${B ? ` i ${B}` : ""}`;
    case "fr": return `${vowel(A) ? "d'" : "du "}${A}${B ? ` et ${B}` : ""}`;
    case "en": return `from the ${A}${B ? ` and ${B}` : ""}`;
    case "de": return `aus ${A}${B ? ` und ${B}` : ""}`;
    case "nl": return `uit het ${A}${B ? ` en ${B}` : ""}`;
  }
}
const KMH: Record<TrLang, string> = { ca: "km/h", en: "km/h", fr: "km/h", de: "km/h", nl: "km/u" };
const TO: Record<TrLang, string> = { ca: "a", en: "to", fr: "à", de: "bis", nl: "tot" };
const num = (l: TrLang, n: string) => (l === "en" ? n.replace(",", ".") : n.replace(".", ","));
const range = (l: TrLang, a: string, b?: string) => (b ? `${num(l, a)} ${TO[l]} ${num(l, b)}` : num(l, a));

const D = `(${DIR_KEYS.join("|")})`;
const N = "(\\d+(?:[.,]\\d+)?)";

type Rule = { re: RegExp; tr: (l: TrLang, m: RegExpMatchArray) => string };
const RULES: Rule[] = [
  {
    /* Viento del norte y noroeste de 50 a 60 km/h (fuerza 7) */
    re: new RegExp(`^viento (?:de componente |del |de )${D}(?: y ${D})?(?: de ${N}(?: a ${N})? km/h(?: \\(fuerza (\\d+)\\))?)?`, "i"),
    tr: (l, m) => {
      const speed = m[3] ? range(l, m[3], m[4]) + " " + KMH[l] : "";
      const force = m[5] ? { ca: `(força ${m[5]})`, en: `(force ${m[5]})`, fr: `(force ${m[5]})`, de: `(Stärke ${m[5]})`, nl: `(kracht ${m[5]})` }[l] : "";
      const head = { ca: "Vent", en: "Wind", fr: "Vent", de: "Wind", nl: "Wind" }[l];
      const sp = speed ? { ca: ` de ${speed}`, en: `, ${speed}`, fr: ` de ${speed}`, de: `, ${speed}`, nl: `, ${speed}` }[l] : "";
      return `${head} ${fromDirs(l, m[1], m[2])}${sp}${force ? " " + force : ""}`;
    },
  },
  {
    /* con rachas de 80 a 90 km/h */
    re: new RegExp(`^con rachas(?: máximas)? de ${N}(?: a ${N})? km/h`, "i"),
    tr: (l, m) => ({ ca: "amb ratxes de", en: "with gusts of", fr: "avec des rafales de", de: "mit Böen von", nl: "met windstoten van" })[l] + ` ${range(l, m[1], m[2])} ${KMH[l]}`,
  },
  {
    /* Rachas máximas: 80 km/h */
    re: new RegExp(`^rachas máximas: ${N} km/h`, "i"),
    tr: (l, m) => ({ ca: "Ratxes màximes:", en: "Maximum gusts:", fr: "Rafales maximales :", de: "Maximale Böen:", nl: "Maximale windstoten:" })[l] + ` ${num(l, m[1])} ${KMH[l]}`,
  },
  {
    /* olas de 3 a 4 metros · mar combinada del noroeste de 3 a 4 m */
    re: new RegExp(`^(?:olas|mar combinada(?: del ${D})?) de ${N}(?: a ${N})? (?:metros|m)\\b`, "i"),
    tr: (l, m) => {
      const r = range(l, m[2], m[3]);
      if (m[0].toLowerCase().startsWith("olas"))
        return { ca: `onades de ${r} metres`, en: `waves of ${r} metres`, fr: `des vagues de ${r} mètres`, de: `Wellen von ${r} Metern`, nl: `golven van ${r} meter` }[l];
      const from = m[1] ? " " + fromDirs(l, m[1]) : "";
      return { ca: `mar combinada${from} de ${r} metres`, en: `combined sea${from} of ${r} metres`, fr: `mer combinée${from} de ${r} mètres`, de: `kombinierte See${from} von ${r} Metern`, nl: `gecombineerde zee${from} van ${r} meter` }[l];
    },
  },
  {
    /* afectando a la mitad sur */
    re: /^afectando a la mitad (norte|sur|este|oeste)/i,
    tr: (l, m) => HALF[l][canon(m[1])],
  },
  {
    /* Afecta al norte de la zona y puntos cercanos a la línea de costa */
    re: /^afecta al? (norte|sur|este|oeste) de la zona( y (?:a )?puntos cercanos a la línea de costa)?/i,
    tr: (l, m) => {
      const a = AREA[l][canon(m[1])];
      const coast = m[2] ? { ca: " i punts propers a la línia de costa", en: " and places near the coastline", fr: " et les points proches du littoral", de: " und küstennahe Orte", nl: " en plaatsen dicht bij de kust" }[l] : "";
      return ({ ca: `Afecta ${a} de la zona`, en: `Affects ${a} of the area`, fr: `Touche ${a} de la zone`, de: `Betrifft ${a} des Gebiets`, nl: `Geldt voor ${a} van het gebied` })[l] + coast;
    },
  },
  {
    re: /^aviso de baja probabilidad/i,
    tr: (l) => ({ ca: "Avís de baixa probabilitat", en: "Low-probability warning", fr: "Alerte de faible probabilité", de: "Warnung mit geringer Wahrscheinlichkeit", nl: "Waarschuwing met lage waarschijnlijkheid" })[l],
  },
  {
    /* Precipitación acumulada en una hora: 20 mm · en 12 horas: 60 mm */
    re: /^precipitaci[oó]n acumulada en (una|\d+) horas?: (\d+(?:[.,]\d+)?) mm/i,
    tr: (l, m) => {
      const h = m[1].toLowerCase() === "una" ? "1" : m[1];
      const hw = { ca: h === "1" ? "hora" : "hores", en: h === "1" ? "hour" : "hours", fr: h === "1" ? "heure" : "heures", de: h === "1" ? "Stunde" : "Stunden", nl: "uur" }[l];
      return ({ ca: "Precipitació acumulada en", en: "Accumulated rainfall in", fr: "Précipitations cumulées en", de: "Niederschlag in", nl: "Neerslag in" })[l] + ` ${h} ${hw}${l === "fr" ? " :" : ":"} ${num(l, m[2])} mm`;
    },
  },
  {
    /* Temperatura máxima: 38 ºC */
    re: /^temperaturas? (máxima|mínima)s?: (-?\d+) ?[ºo°]\s?c/i,
    tr: (l, m) => {
      const max = m[1].toLowerCase().startsWith("má");
      return ({ ca: max ? "Temperatura màxima:" : "Temperatura mínima:", en: max ? "Maximum temperature:" : "Minimum temperature:", fr: max ? "Température maximale :" : "Température minimale :", de: max ? "Höchsttemperatur:" : "Tiefsttemperatur:", nl: max ? "Maximumtemperatuur:" : "Minimumtemperatuur:" })[l] + ` ${m[2]} °C`;
    },
  },
  {
    /* Tormentas con granizo */
    re: /^tormentas?(?: (con|y) granizo)?/i,
    tr: (l, m) =>
      m[1]
        ? { ca: "Tempestes amb calamarsa", en: "Thunderstorms with hail", fr: "Orages avec grêle", de: "Gewitter mit Hagel", nl: "Onweer met hagel" }[l]
        : { ca: "Tempestes", en: "Thunderstorms", fr: "Orages", de: "Gewitter", nl: "Onweer" }[l],
  },
  {
    /* Mar de fondo del este de 2 a 3 metros */
    re: new RegExp(`^mar de fondo(?: del ${D})? de ${N}(?: a ${N})? (?:metros|m)\\b`, "i"),
    tr: (l, m) => {
      const r = range(l, m[2], m[3]);
      const from = m[1] ? " " + fromDirs(l, m[1]) : "";
      return { ca: `mar de fons${from} de ${r} metres`, en: `swell${from} of ${r} metres`, fr: `houle${from} de ${r} mètres`, de: `Dünung${from} von ${r} Metern`, nl: `deining${from} van ${r} meter` }[l];
    },
  },
  { re: /^y /i, tr: (l) => ({ ca: "i ", en: "and ", fr: "et ", de: "und ", nl: "en " })[l] },
];

const cap = (s: string) => s.replace(/(^|[.!?]\s+)(\p{Ll})/gu, (_, a, b) => a + b.toUpperCase());

/* Devuelve la traducción si todo el texto está formado por frases conocidas; si no, null */
export function translateAemet(es: string, l: TrLang): string | null {
  let rest = es.trim();
  let out = "";
  while (rest) {
    const p = rest.match(/^[\s.,;]+/);
    if (p) {
      out += p[0].replace(/\s+/g, " ");
      rest = rest.slice(p[0].length);
      continue;
    }
    const r = RULES.find((x) => x.re.test(rest));
    if (!r) return null;
    const m = rest.match(r.re)!;
    const t = r.tr(l, m);
    out += /\s$/.test(t) || !out || /\s$/.test(out) ? t : " " + t;
    rest = rest.slice(m[0].length);
  }
  return cap(out.replace(/\s+/g, " ").trim());
}
