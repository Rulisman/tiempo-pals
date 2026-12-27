import climate from "./sea-climate.json";

/* Temperatura del mar por meses (scripts/sea-climate.py) */
export type SeaMonth = { m: number; avg: number; min: number; max: number; p20: number; p22: number; years: Record<string, number> };
export const SEA = climate as unknown as { from: string; to: string; years: [number, number]; months: SeaMonth[] };

/* Años completos de datos, p. ej. «2023–2026» */
export const seaSpan = () => {
  const ys = new Set<string>();
  for (const m of SEA.months) for (const y of Object.keys(m.years)) ys.add(y);
  const list = [...ys].map(Number).filter((y) => SEA.months.filter((m) => m.years[y] != null).length >= 10).sort();
  return `${list[0]}–${list[list.length - 1]}`;
};

/* Índice en la tabla «¿Cómo se nota el agua?» */
export const feelLevel = (t: number) => (t < 16 ? 0 : t < 19 ? 1 : t < 22 ? 2 : t < 25 ? 3 : 4);
export const FEEL_COLORS = ["#60a5fa", "#7dd3fc", "#5eead4", "#fcd34d", "#fb923c"];

export const monthName = (locale: string, m: number) => new Intl.DateTimeFormat(locale, { month: "long" }).format(new Date(2026, m - 1, 15));
