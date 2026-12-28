import content from "./travel-content.json";
import type { Lang } from "./i18n";

/* Páginas de viaje (los 12 meses y «mejor época»), en los seis idiomas */
export const TRAVEL_LANGS = ["es", "ca", "en", "fr", "de", "nl"] as const satisfies readonly Lang[];
export type TravelLang = (typeof TRAVEL_LANGS)[number];
export const isTravelLang = (l: string): l is TravelLang => (TRAVEL_LANGS as readonly string[]).includes(l);

export const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"] as const;
export type Month = (typeof MONTHS)[number];
export const GUIDE = "best-time-to-visit";
export const SLUGS = [...MONTHS.map((m) => `weather-${m}` as const), GUIDE] as const;
export type Slug = (typeof SLUGS)[number];

type Faq = { q: string; a: string };
export type MonthPage = {
  path: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  sections: { id: string; heading: string; text: string }[];
  packing: { heading: string; items: string[] };
  faq: Faq[];
};
export type GuidePage = Omit<MonthPage, "sections" | "packing"> & {
  plans: { plan: string; months: string; why: string }[];
  closing: string;
};
type Labels = { sea: string; wind: string; who: string; pack: string; faq: string; live: string; tbl: string[]; m: string[]; plan: string[]; src: string };
export type Climate = { mx: number; mn: number; mm: number; rd: number; g55: number; sea: number; sl: number; sh: number; s20: number };

const C = content as unknown as {
  locales: Record<TravelLang, { labels: Labels; pages: Record<string, MonthPage | GuidePage> }>;
  climate: Record<Month, Climate>;
};

export const travel = (l: TravelLang) => C.locales[l];
export const monthPage = (l: TravelLang, m: Month) => C.locales[l].pages[`weather-${m}`] as MonthPage;
export const guidePage = (l: TravelLang) => C.locales[l].pages[GUIDE] as GuidePage;
export const climate = (m: Month) => C.climate[m];
export const monthOfSlug = (s: string) => MONTHS.find((m) => `weather-${m}` === s);
