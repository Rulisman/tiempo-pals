import type { Lang } from "./i18n";

/* Textos de la portada reestructurada y de las páginas «Histórico» y «La playa» */
export const HISTORY_PATH = "/weather-history";
export const BEACH_PATH = "/beach";

type Page = { nav: string; title: string; description: string; h1: string; intro: string; sub: string };
type T = {
  history: Page;
  beach: Page;
  kiteTitle: string;
  kiteBest: (range: string) => string;
  kiteNone: string;
  kiteNow: string;
  kiteMore: string;
  radarTitle: string;
  radarHint: string;
  radarOpen: string;
  moreTitle: string;
  seaSub: string;
  trendShow: string;
  trendHide: string;
  pastTitle: string;
  close: string;
};

const es: T = {
  history: {
    nav: "Histórico",
    title: "Histórico del tiempo en Pals: lluvia, temperatura y viento",
    description: "Cuánto ha llovido en Pals, qué temperaturas ha hecho y cuántos días de tramontana: el último mes, mes a mes y año a año desde 2021.",
    h1: "Histórico del tiempo en Pals",
    intro: "Lluvia, temperatura y viento en la playa de Pals: el último mes día a día, mes a mes y año a año, comparados con la media de los últimos 5 años.",
    sub: "Lluvia, temperatura y viento de los últimos 5 años",
  },
  beach: {
    nav: "La playa",
    title: "Playa de Pals: servicios, banderas y calidad del agua",
    description: "Servicios de la playa de Pals (socorristas, duchas, accesos), qué significa cada bandera, el índice UV y dónde consultar la calidad del agua de baño.",
    h1: "La playa de Pals",
    intro: "Todo lo que conviene saber antes de ir: servicios y accesos de cada playa, banderas de los socorristas, protección solar y calidad del agua.",
    sub: "Servicios, banderas, índice UV y calidad del agua",
  },
  kiteTitle: "Kite y windsurf hoy",
  kiteBest: (r) => `Mejores horas: ${r}`,
  kiteNone: "Hoy no se prevén horas navegables",
  kiteNow: "Ahora",
  kiteMore: "Viento hora a hora, modelos, zonas y normas",
  radarTitle: "Radar de lluvia en directo",
  radarHint: "Últimas 2 horas, se renueva cada 10 minutos",
  radarOpen: "Abrir el radar completo",
  moreTitle: "Más información",
  seaSub: "El agua hoy y la media de cada mes",
  trendShow: "Ver la tendencia hasta 16 días",
  trendHide: "Ocultar la tendencia",
  pastTitle: "Días pasados",
  close: "Cerrar",
};

const ca: T = {
  history: {
    nav: "Històric",
    title: "Històric del temps a Pals: pluja, temperatura i vent",
    description: "Quant ha plogut a Pals, quines temperatures ha fet i quants dies de tramuntana: l'últim mes, mes a mes i any a any des del 2021.",
    h1: "Històric del temps a Pals",
    intro: "Pluja, temperatura i vent a la platja de Pals: l'últim mes dia a dia, mes a mes i any a any, comparats amb la mitjana dels últims 5 anys.",
    sub: "Pluja, temperatura i vent dels últims 5 anys",
  },
  beach: {
    nav: "La platja",
    title: "Platja de Pals: serveis, banderes i qualitat de l'aigua",
    description: "Serveis de la platja de Pals (socorristes, dutxes, accessos), què vol dir cada bandera, l'índex UV i on consultar la qualitat de l'aigua de bany.",
    h1: "La platja de Pals",
    intro: "Tot el que convé saber abans d'anar-hi: serveis i accessos de cada platja, banderes dels socorristes, protecció solar i qualitat de l'aigua.",
    sub: "Serveis, banderes, índex UV i qualitat de l'aigua",
  },
  kiteTitle: "Kite i windsurf avui",
  kiteBest: (r) => `Millors hores: ${r}`,
  kiteNone: "Avui no es preveuen hores navegables",
  kiteNow: "Ara",
  kiteMore: "Vent hora a hora, models, zones i normes",
  radarTitle: "Radar de pluja en directe",
  radarHint: "Últimes 2 hores, s'actualitza cada 10 minuts",
  radarOpen: "Obrir el radar complet",
  moreTitle: "Més informació",
  seaSub: "L'aigua avui i la mitjana de cada mes",
  trendShow: "Veure la tendència fins a 16 dies",
  trendHide: "Amagar la tendència",
  pastTitle: "Dies passats",
  close: "Tancar",
};

const en: T = {
  history: {
    nav: "History",
    title: "Pals Weather History: Rain, Temperature and Wind",
    description: "How much it has rained in Pals, how warm it has been and how many days of tramontana: the last month, month by month and year by year since 2021.",
    h1: "Weather history in Pals",
    intro: "Rain, temperature and wind at Pals beach: the last month day by day, month by month and year by year, compared with the average of the last 5 years.",
    sub: "Rain, temperature and wind over the last 5 years",
  },
  beach: {
    nav: "The beach",
    title: "Pals Beach: Services, Flags and Water Quality",
    description: "Services at Pals beach (lifeguards, showers, access), what each flag means, the UV index and where to check the bathing water quality.",
    h1: "Pals beach",
    intro: "What to know before you go: services and access at each beach, lifeguard flags, sun protection and water quality.",
    sub: "Services, flags, UV index and water quality",
  },
  kiteTitle: "Kite and windsurf today",
  kiteBest: (r) => `Best hours: ${r}`,
  kiteNone: "No rideable hours expected today",
  kiteNow: "Now",
  kiteMore: "Hourly wind, models, zones and rules",
  radarTitle: "Live rain radar",
  radarHint: "Last 2 hours, updated every 10 minutes",
  radarOpen: "Open the full radar",
  moreTitle: "More information",
  seaSub: "The water today and the average for each month",
  trendShow: "See the trend up to 16 days",
  trendHide: "Hide the trend",
  pastTitle: "Past days",
  close: "Close",
};

const fr: T = {
  history: {
    nav: "Historique",
    title: "Historique météo à Pals : pluie, température et vent",
    description: "Combien il a plu à Pals, quelles températures et combien de jours de tramontane : le dernier mois, mois par mois et année par année depuis 2021.",
    h1: "Historique météo à Pals",
    intro: "Pluie, température et vent à la plage de Pals : le dernier mois jour par jour, mois par mois et année par année, comparés à la moyenne des 5 dernières années.",
    sub: "Pluie, température et vent des 5 dernières années",
  },
  beach: {
    nav: "La plage",
    title: "Plage de Pals : services, drapeaux et qualité de l'eau",
    description: "Services de la plage de Pals (sauveteurs, douches, accès), la signification de chaque drapeau, l'indice UV et où consulter la qualité de l'eau de baignade.",
    h1: "La plage de Pals",
    intro: "Ce qu'il faut savoir avant d'y aller : services et accès de chaque plage, drapeaux des sauveteurs, protection solaire et qualité de l'eau.",
    sub: "Services, drapeaux, indice UV et qualité de l'eau",
  },
  kiteTitle: "Kite et windsurf aujourd'hui",
  kiteBest: (r) => `Meilleures heures : ${r}`,
  kiteNone: "Pas d'heures navigables prévues aujourd'hui",
  kiteNow: "Maintenant",
  kiteMore: "Vent heure par heure, modèles, zones et règles",
  radarTitle: "Radar de pluie en direct",
  radarHint: "2 dernières heures, mis à jour toutes les 10 minutes",
  radarOpen: "Ouvrir le radar complet",
  moreTitle: "Plus d'informations",
  seaSub: "L'eau aujourd'hui et la moyenne de chaque mois",
  trendShow: "Voir la tendance jusqu'à 16 jours",
  trendHide: "Masquer la tendance",
  pastTitle: "Jours passés",
  close: "Fermer",
};

const de: T = {
  history: {
    nav: "Rückblick",
    title: "Wetterrückblick Pals: Regen, Temperatur und Wind",
    description: "Wie viel es in Pals geregnet hat, wie warm es war und wie viele Tramontana-Tage: der letzte Monat, Monat für Monat und Jahr für Jahr seit 2021.",
    h1: "Wetterrückblick für Pals",
    intro: "Regen, Temperatur und Wind am Strand von Pals: der letzte Monat Tag für Tag, Monat für Monat und Jahr für Jahr, verglichen mit dem Mittel der letzten 5 Jahre.",
    sub: "Regen, Temperatur und Wind der letzten 5 Jahre",
  },
  beach: {
    nav: "Der Strand",
    title: "Strand von Pals: Service, Flaggen und Wasserqualität",
    description: "Service am Strand von Pals (Rettungsschwimmer, Duschen, Zugänge), was jede Flagge bedeutet, der UV-Index und wo man die Badewasserqualität findet.",
    h1: "Der Strand von Pals",
    intro: "Gut zu wissen vor dem Strandbesuch: Service und Zugänge an jedem Strand, Flaggen der Rettungsschwimmer, Sonnenschutz und Wasserqualität.",
    sub: "Service, Flaggen, UV-Index und Wasserqualität",
  },
  kiteTitle: "Kiten und Windsurfen heute",
  kiteBest: (r) => `Beste Stunden: ${r}`,
  kiteNone: "Heute keine fahrbaren Stunden erwartet",
  kiteNow: "Jetzt",
  kiteMore: "Wind stündlich, Modelle, Zonen und Regeln",
  radarTitle: "Regenradar live",
  radarHint: "Letzte 2 Stunden, alle 10 Minuten neu",
  radarOpen: "Ganzes Radar öffnen",
  moreTitle: "Mehr Informationen",
  seaSub: "Das Wasser heute und das Mittel jedes Monats",
  trendShow: "Trend bis 16 Tage anzeigen",
  trendHide: "Trend ausblenden",
  pastTitle: "Vergangene Tage",
  close: "Schließen",
};

const nl: T = {
  history: {
    nav: "Terugblik",
    title: "Weergeschiedenis Pals: regen, temperatuur en wind",
    description: "Hoeveel het in Pals heeft geregend, hoe warm het was en hoeveel dagen tramontane: de laatste maand, per maand en per jaar sinds 2021.",
    h1: "Weergeschiedenis van Pals",
    intro: "Regen, temperatuur en wind op het strand van Pals: de laatste maand per dag, per maand en per jaar, vergeleken met het gemiddelde van de laatste 5 jaar.",
    sub: "Regen, temperatuur en wind van de laatste 5 jaar",
  },
  beach: {
    nav: "Het strand",
    title: "Strand van Pals: voorzieningen, vlaggen en waterkwaliteit",
    description: "Voorzieningen op het strand van Pals (strandwacht, douches, toegang), wat elke vlag betekent, de UV-index en waar je de zwemwaterkwaliteit vindt.",
    h1: "Het strand van Pals",
    intro: "Handig om te weten voor je gaat: voorzieningen en toegang per strand, vlaggen van de strandwacht, zonbescherming en waterkwaliteit.",
    sub: "Voorzieningen, vlaggen, UV-index en waterkwaliteit",
  },
  kiteTitle: "Kite en windsurf vandaag",
  kiteBest: (r) => `Beste uren: ${r}`,
  kiteNone: "Vandaag geen vaarbare uren verwacht",
  kiteNow: "Nu",
  kiteMore: "Wind per uur, modellen, zones en regels",
  radarTitle: "Regenradar live",
  radarHint: "Laatste 2 uur, elke 10 minuten bijgewerkt",
  radarOpen: "Volledige radar openen",
  moreTitle: "Meer informatie",
  seaSub: "Het water vandaag en het gemiddelde per maand",
  trendShow: "Trend tot 16 dagen bekijken",
  trendHide: "Trend verbergen",
  pastTitle: "Afgelopen dagen",
  close: "Sluiten",
};

export const SECTIONS: Record<Lang, T> = { es, ca, en, fr, de, nl };
