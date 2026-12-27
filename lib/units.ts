/* Unidades de viento: el dato llega siempre en km/h */
export type WindUnit = "kmh" | "kn" | "bft";
export const WIND_UNITS: WindUnit[] = ["kmh", "kn", "bft"];
export const UNIT_KEY = "meteopals-unit";

const BFT = [1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118];
export const beaufort = (kmh: number) => BFT.filter((l) => Math.round(kmh) >= l).length;

export const unitLabel = (u: WindUnit) => (u === "kmh" ? "km/h" : u === "kn" ? "kn" : "Bft");

export function windValue(kmh: number, u: WindUnit) {
  if (kmh == null || Number.isNaN(kmh)) return "–";
  if (u === "kn") return String(Math.round(kmh / 1.852));
  if (u === "bft") return String(beaufort(kmh));
  return String(Math.round(kmh));
}
export const windText = (kmh: number, u: WindUnit) => `${windValue(kmh, u)} ${unitLabel(u)}`;
