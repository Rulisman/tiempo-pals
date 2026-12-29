import type { Lang } from "./i18n";
import { relClass } from "./nautic";

/* Modelos que se comparan en la página de kite. El orden coincide con MODEL_KEYS en worker/index.ts. */
export const MODELS = [
  { key: "icon_seamless", name: "ICON", org: "DWD", color: "#38bdf8" },
  { key: "meteofrance_seamless", name: "AROME", org: "Météo-France", color: "#a78bfa" },
  { key: "ecmwf_ifs025", name: "IFS", org: "ECMWF", color: "#fbbf24" },
  { key: "ecmwf_aifs025_single", name: "AIFS", org: "ECMWF", color: "#f472b6" },
  { key: "gfs_seamless", name: "GFS", org: "NOAA", color: "#4ade80" },
] as const;

/* Qué da cada modelo para un día, entre las 10 y las 19 h:
   0 poco viento · 1 navegable (≥ 3 h de 12 nudos o más, de mar o de lado) · 2 de tierra (≥ 3 h de 12 nudos o más desde tierra) */
export const FROM = 10;
export const TO = 19;
export const RIDE_KN = 12;
export const RIDE_HOURS = 3;

export type ModelDay = { model: (typeof MODELS)[number]; max: number; cat: 0 | 1 | 2 };
export type Day = { date: string; models: ModelDay[]; cat: 0 | 1 | 2; votes: number; level: 0 | 1 | 2 };

type Hourly = Record<string, (number | null)[]> & { time: string[] };

export function compareModels(h: Hourly): Day[] {
  const dates = [...new Set(h.time.map((t) => t.slice(0, 10)))];
  return dates
    .map((date) => {
      const models: ModelDay[] = [];
      for (const model of MODELS) {
        const sp = h[`wind_speed_10m_${model.key}`];
        const dr = h[`wind_direction_10m_${model.key}`];
        if (!sp || !dr) continue;
        let n = 0, ride = 0, off = 0, max = 0;
        h.time.forEach((t, i) => {
          const hr = Number(t.slice(11, 13));
          const kn = sp[i];
          const dir = dr[i];
          if (!t.startsWith(date) || hr < FROM || hr > TO || kn == null || dir == null) return;
          n++;
          max = Math.max(max, kn);
          if (kn >= RIDE_KN) relClass(dir) >= 3 ? off++ : ride++;
        });
        if (n < 6) continue; /* el modelo no llega a ese día */
        const cat = off >= RIDE_HOURS && off >= ride ? 2 : ride >= RIDE_HOURS ? 1 : off >= RIDE_HOURS ? 2 : 0;
        models.push({ model, max, cat });
      }
      const count = [0, 0, 0];
      models.forEach((m) => count[m.cat]++);
      const cat = count.indexOf(Math.max(...count)) as 0 | 1 | 2;
      const votes = count[cat];
      /* 2 coinciden todos · 1 discrepa uno · 0 no se ponen de acuerdo */
      const level = (votes === models.length ? 2 : votes === models.length - 1 ? 1 : 0) as 0 | 1 | 2;
      return { date, models, cat, votes, level };
    })
    .filter((d) => d.models.length >= 3);
}

type T = {
  title: string;
  intro: string;
  loading: string;
  error: string;
  cats: [string, string, string];
  levels: [string, string, string];
  votes: (n: number, total: number) => string;
  today: string;
  tomorrow: string;
  legend: string;
  scale: string;
  models: string;
  graphcast: string;
};

export const MODELS_T: Record<Lang, T> = {
  es: {
    title: "¿Coinciden los modelos?",
    intro: "Comparamos cinco modelos meteorológicos para Pals. Si coinciden, la previsión es más fiable; si no, vuelve a mirarla más cerca del día.",
    loading: "Comparando los modelos…",
    error: "No he podido cargar los modelos. Vuelve a intentarlo en un rato.",
    cats: ["Poco viento", "Viento navegable", "Viento de tierra"],
    levels: ["No se ponen de acuerdo", "Casi todos coinciden", "Coinciden todos"],
    votes: (n, t) => `${n} de ${t} modelos`,
    today: "Hoy",
    tomorrow: "Mañana",
    legend:
      "Cada punto es el viento medio más fuerte que da un modelo entre las 10 y las 19 h. Navegable: al menos 3 horas de 12 nudos o más, con viento de mar o de lado. De tierra: al menos 3 horas de 12 nudos o más soplando desde tierra.",
    scale: "nudos",
    models: "Modelos: ICON (DWD, Alemania), AROME/ARPEGE (Météo-France), IFS y AIFS (ECMWF; AIFS funciona con inteligencia artificial) y GFS (NOAA, EE. UU.), a través de Open-Meteo.",
    graphcast: "GraphCast, de Google DeepMind, no se incluye porque ahora mismo no publica datos para Pals.",
  },
  ca: {
    title: "Coincideixen els models?",
    intro: "Comparem cinc models meteorològics per a Pals. Si coincideixen, la previsió és més fiable; si no, torna-la a mirar més a prop del dia.",
    loading: "Comparant els models…",
    error: "No he pogut carregar els models. Torna-ho a provar d'aquí a una estona.",
    cats: ["Poc vent", "Vent navegable", "Vent de terra"],
    levels: ["No es posen d'acord", "Gairebé tots coincideixen", "Coincideixen tots"],
    votes: (n, t) => `${n} de ${t} models`,
    today: "Avui",
    tomorrow: "Demà",
    legend:
      "Cada punt és el vent mitjà més fort que dona un model entre les 10 i les 19 h. Navegable: com a mínim 3 hores de 12 nusos o més, amb vent de mar o de costat. De terra: com a mínim 3 hores de 12 nusos o més bufant des de terra.",
    scale: "nusos",
    models: "Models: ICON (DWD, Alemanya), AROME/ARPEGE (Météo-France), IFS i AIFS (ECMWF; l'AIFS funciona amb intel·ligència artificial) i GFS (NOAA, EUA), a través d'Open-Meteo.",
    graphcast: "GraphCast, de Google DeepMind, no s'hi inclou perquè ara mateix no publica dades per a Pals.",
  },
  en: {
    title: "Do the models agree?",
    intro: "We compare five weather models for Pals. When they agree, the forecast is more reliable; when they don't, check again closer to the day.",
    loading: "Comparing the models…",
    error: "Couldn't load the models. Please try again in a while.",
    cats: ["Light wind", "Rideable wind", "Offshore wind"],
    levels: ["Models disagree", "Almost all agree", "All agree"],
    votes: (n, t) => `${n} of ${t} models`,
    today: "Today",
    tomorrow: "Tomorrow",
    legend:
      "Each dot is the strongest mean wind a model gives between 10 am and 7 pm. Rideable: at least 3 hours of 12 knots or more, onshore or cross-shore. Offshore: at least 3 hours of 12 knots or more blowing from the land.",
    scale: "knots",
    models: "Models: ICON (DWD, Germany), AROME/ARPEGE (Météo-France), IFS and AIFS (ECMWF; AIFS is an AI model) and GFS (NOAA, USA), via Open-Meteo.",
    graphcast: "Google DeepMind's GraphCast is not included because it is not publishing data for Pals at the moment.",
  },
  fr: {
    title: "Les modèles sont-ils d’accord ?",
    intro: "Nous comparons cinq modèles météo pour Pals. S’ils concordent, la prévision est plus fiable ; sinon, revérifiez-la à l’approche du jour.",
    loading: "Comparaison des modèles…",
    error: "Impossible de charger les modèles. Réessayez dans un moment.",
    cats: ["Peu de vent", "Vent navigable", "Vent de terre"],
    levels: ["Les modèles divergent", "Presque tous d’accord", "Tous d’accord"],
    votes: (n, t) => `${n} modèles sur ${t}`,
    today: "Aujourd’hui",
    tomorrow: "Demain",
    legend:
      "Chaque point est le vent moyen le plus fort donné par un modèle entre 10 h et 19 h. Navigable : au moins 3 heures à 12 nœuds ou plus, vent de mer ou de travers. De terre : au moins 3 heures à 12 nœuds ou plus soufflant depuis la terre.",
    scale: "nœuds",
    models: "Modèles : ICON (DWD, Allemagne), AROME/ARPEGE (Météo-France), IFS et AIFS (ECMWF ; AIFS est un modèle d’intelligence artificielle) et GFS (NOAA, États-Unis), via Open-Meteo.",
    graphcast: "GraphCast, de Google DeepMind, n’est pas inclus car il ne publie pas de données pour Pals en ce moment.",
  },
  de: {
    title: "Sind sich die Modelle einig?",
    intro: "Wir vergleichen fünf Wettermodelle für Pals. Sind sie sich einig, ist die Vorhersage verlässlicher; wenn nicht, schauen Sie näher am Tag noch einmal nach.",
    loading: "Modelle werden verglichen…",
    error: "Die Modelle konnten nicht geladen werden. Bitte versuchen Sie es später noch einmal.",
    cats: ["Wenig Wind", "Fahrbarer Wind", "Ablandiger Wind"],
    levels: ["Modelle uneinig", "Fast alle einig", "Alle einig"],
    votes: (n, t) => `${n} von ${t} Modellen`,
    today: "Heute",
    tomorrow: "Morgen",
    legend:
      "Jeder Punkt ist der stärkste mittlere Wind, den ein Modell zwischen 10 und 19 Uhr angibt. Fahrbar: mindestens 3 Stunden mit 12 Knoten oder mehr, auflandig oder sideshore. Ablandig: mindestens 3 Stunden mit 12 Knoten oder mehr vom Land her.",
    scale: "Knoten",
    models: "Modelle: ICON (DWD, Deutschland), AROME/ARPEGE (Météo-France), IFS und AIFS (ECMWF; AIFS ist ein KI-Modell) und GFS (NOAA, USA), über Open-Meteo.",
    graphcast: "GraphCast von Google DeepMind ist nicht dabei, weil es derzeit keine Daten für Pals veröffentlicht.",
  },
  nl: {
    title: "Zijn de modellen het eens?",
    intro: "We vergelijken vijf weermodellen voor Pals. Zijn ze het eens, dan is de verwachting betrouwbaarder; zo niet, kijk dan dichter bij de dag nog eens.",
    loading: "Modellen vergelijken…",
    error: "De modellen konden niet worden geladen. Probeer het straks nog eens.",
    cats: ["Weinig wind", "Bevaarbare wind", "Aflandige wind"],
    levels: ["Modellen zijn het oneens", "Bijna allemaal eens", "Allemaal eens"],
    votes: (n, t) => `${n} van ${t} modellen`,
    today: "Vandaag",
    tomorrow: "Morgen",
    legend:
      "Elke stip is de sterkste gemiddelde wind die een model geeft tussen 10 en 19 uur. Bevaarbaar: minstens 3 uur 12 knopen of meer, aanlandig of sideshore. Aflandig: minstens 3 uur 12 knopen of meer vanaf het land.",
    scale: "knopen",
    models: "Modellen: ICON (DWD, Duitsland), AROME/ARPEGE (Météo-France), IFS en AIFS (ECMWF; AIFS is een AI-model) en GFS (NOAA, VS), via Open-Meteo.",
    graphcast: "GraphCast van Google DeepMind is niet opgenomen omdat het op dit moment geen gegevens voor Pals publiceert.",
  },
};
