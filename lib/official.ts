import type { Lang } from "./i18n";

/* Textos de los datos oficiales: avisos de AEMET, estado de las playas de la Generalitat,
   servicios de las playas y calidad del agua, y la franja de las próximas 24 horas. */

export const WARN_COLORS: Record<number, string> = { 2: "#facc15", 3: "#fb923c", 4: "#ef4444" };
export const OFFICIAL_FLAG_COLORS: Record<string, string> = { verda: "#22c55e", groga: "#facc15", vermella: "#ef4444", complet: "#94a3b8" };

/* Servicios oficiales de 2026 (Generalitat, «Serveis de les platges de Catalunya») */
export const SERVICES_DATE = "2026-09-14";
export const SEASON_2026 = { from: "2026-06-13", to: "2026-09-13" };
export type ServiceKey =
  | "lifeguards" | "firstAid" | "toilets" | "showers" | "adaptedToilets" | "disabledParking" | "parking" | "kiosk"
  | "police" | "buoys" | "bus" | "nautical" | "coastPath" | "access" | "bathSupport" | "ambulance" | "sports"
  | "naturist" | "sunbeds" | "bars" | "promenade";
export const BEACH_SERVICES: { name: string; services: ServiceKey[] }[] = [
  {
    name: "Platja del Grau",
    services: ["lifeguards", "firstAid", "toilets", "adaptedToilets", "showers", "parking", "disabledParking", "kiosk", "bars", "sunbeds", "nautical", "buoys", "bus", "promenade", "coastPath", "police"],
  },
  {
    name: "Platja Gran",
    services: ["lifeguards", "firstAid", "ambulance", "toilets", "adaptedToilets", "showers", "access", "bathSupport", "parking", "disabledParking", "kiosk", "sports", "nautical", "buoys", "bus", "coastPath", "naturist", "police"],
  },
];

export const LINKS = {
  aemet: "https://www.aemet.es/es/eltiempo/prediccion/avisos",
  meteoalarm: "https://meteoalarm.org/",
  beachStatus: "https://interior.gencat.cat/ca/arees_dactuacio/proteccio_civil/estatplatges/",
  statusData: "https://analisi.transparenciacatalunya.cat/Turisme/Estat-de-les-platges-de-Catalunya-informaci-immedi/4baz-cjv2",
  servicesData: "https://analisi.transparenciacatalunya.cat/d/wcxa-38q9",
  waterQuality: "https://platgescat.aca.gencat.cat/platgescat/",
  nayade: "https://nayadeciudadano.sanidad.gob.es/",
};

const es = {
  warn: {
    title: "Aviso oficial de AEMET",
    levels: { 2: "Aviso amarillo", 3: "Aviso naranja", 4: "Aviso rojo" } as Record<number, string>,
    kinds: { coastalevent: "fenómenos costeros", Wind: "viento", rain: "lluvia", thunderstorm: "tormentas", "high-temperature": "calor", "low-temperature": "frío", snow: "nieve", fog: "niebla" } as Record<string, string>,
    zone: "Empordà",
    when: (from: string, to: string) => `De ${from} a ${to}`,
    detail: "",
    source: "Fuente: AEMET, vía Meteoalarm",
    zoneCoast: "Es para las aguas costeras de todo el Empordà, hasta 20 millas mar adentro, incluida la zona del Cap de Creus, donde el viento sopla mucho más que en Pals.",
    zoneLand: "Es para la comarca del Empordà.",
    local: (w: string, g: string, h: string | null) => `En la playa de Pals en esas horas se prevé viento de hasta ${w}, con rachas de ${g}${h ? ` y olas de hasta ${h} m` : ""}.`,
    calmBeach: "En la orilla de Pals no se espera viento fuerte, pero puede llegar oleaje. Respeta la bandera.",
    calmKite: "Mar adentro puede soplar mucho más fuerte que en la orilla. No te alejes de la costa.",
    foldedGust: (g: string) => `En Pals: rachas de hasta ${g}`,
    verdict: (lvl: string, kind: string) => `${lvl} de AEMET por ${kind}`,
  },
  flag: {
    title: "Bandera oficial hoy",
    names: { verda: "Verde", groga: "Amarilla", vermella: "Roja", complet: "Playa llena" } as Record<string, string>,
    jelly: "Medusas",
    sea: { plana: "mar plana", arrissada: "mar rizada", marejol: "marejadilla", maror: "marejada", "forta maror": "fuerte marejada", brava: "mar brava", maregassa: "mar gruesa" } as Record<string, string>,
    clarity: { transparent: "agua transparente", terbola: "agua turbia", "molt terbola": "agua muy turbia" } as Record<string, string>,
    source: "Parte de los socorristas · Generalitat de Catalunya",
    when: (d: string) => `Parte del ${d}`,
  },
  info: {
    title: "La playa: servicios y calidad del agua",
    season: (from: string, to: string) => `Temporada de playa con socorristas en 2026: del ${from} al ${to}. No se admiten perros.`,
    sand: "Arena muy gruesa y fondo con mucha pendiente: el agua cubre enseguida. Ojo con los niños.",
    services: {
      lifeguards: "Socorristas", firstAid: "Puesto de socorro", toilets: "Lavabos", showers: "Duchas", adaptedToilets: "Lavabos adaptados",
      disabledParking: "Aparcamiento adaptado", parking: "Aparcamiento", kiosk: "Quiosco de bebidas", police: "Atención policial",
      buoys: "Zona de baño balizada", bus: "Transporte público", nautical: "Actividades náuticas", coastPath: "Camino de ronda",
      access: "Acceso adaptado", bathSupport: "Ayuda al baño adaptado", ambulance: "Ambulancia", sports: "Campos de deporte",
      naturist: "Zona naturista", sunbeds: "Alquiler de sombrillas y hamacas", bars: "Bares y restaurantes", promenade: "Paseo marítimo",
    } as Record<ServiceKey, string>,
    servicesSource: "Servicios según la Generalitat de Catalunya (temporada 2026).",
    waterTitle: "Calidad del agua de baño",
    water: "En temporada, la Agència Catalana de l'Aigua analiza el agua de las playas de Pals y publica los resultados y la calificación oficial.",
    waterLink: "Ver los análisis oficiales (ACA)",
    nayadeLink: "Calificación en Náyade (Ministerio de Sanidad)",
  },
  next24: { title: "Previsión por horas: próximas 48 h", hint: "Desliza para ver más horas." },
  wavePeriod: (s: string) => `periodo ${s} s`,
  swell: (h: string, s: string) => `Mar de fondo: ${h} m · ${s} s`,
};

export type OfficialDict = typeof es;

const ca: OfficialDict = {
  warn: {
    title: "Avís oficial de l'AEMET",
    levels: { 2: "Avís groc", 3: "Avís taronja", 4: "Avís vermell" },
    kinds: { coastalevent: "fenòmens costaners", Wind: "vent", rain: "pluja", thunderstorm: "tempestes", "high-temperature": "calor", "low-temperature": "fred", snow: "neu", fog: "boira" },
    zone: "Empordà",
    when: (from, to) => `De ${from} a ${to}`,
    detail: "Detall de l'AEMET, en castellà:",
    source: "Font: AEMET, via Meteoalarm",
    zoneCoast: "És per a les aigües costaneres de tot l'Empordà, fins a 20 milles mar endins, inclosa la zona del Cap de Creus, on el vent bufa molt més que a Pals.",
    zoneLand: "És per a la comarca de l'Empordà.",
    local: (w, g, h) => `A la platja de Pals, en aquestes hores, es preveu vent de fins a ${w}, amb ràfegues de ${g}${h ? ` i onades de fins a ${h} m` : ""}.`,
    calmBeach: "A la vora de Pals no s'espera vent fort, però hi pot arribar onatge. Respecta la bandera.",
    calmKite: "Mar endins pot bufar molt més fort que a la vora. No t'allunyis de la costa.",
    foldedGust: (g: string) => `A Pals: ràfegues de fins a ${g}`,
    verdict: (lvl, kind) => `${lvl} de l'AEMET per ${kind}`,
  },
  flag: {
    title: "Bandera oficial avui",
    names: { verda: "Verda", groga: "Groga", vermella: "Vermella", complet: "Platja plena" },
    jelly: "Meduses",
    sea: { plana: "mar plana", arrissada: "mar arrissada", marejol: "marejol", maror: "maror", "forta maror": "forta maror", brava: "mar brava", maregassa: "maregassa" },
    clarity: { transparent: "aigua transparent", terbola: "aigua tèrbola", "molt terbola": "aigua molt tèrbola" },
    source: "Part dels socorristes · Generalitat de Catalunya",
    when: (d) => `Part del ${d}`,
  },
  info: {
    title: "La platja: serveis i qualitat de l'aigua",
    season: (from, to) => `Temporada de platja amb socorristes el 2026: del ${from} al ${to}. No s'hi admeten gossos.`,
    sand: "Sorra molt gruixuda i fons amb molt de pendent: l'aigua cobreix de seguida. Compte amb els infants.",
    services: {
      lifeguards: "Socorristes", firstAid: "Lloc de socors", toilets: "Lavabos", showers: "Dutxes", adaptedToilets: "Lavabos adaptats",
      disabledParking: "Aparcament adaptat", parking: "Aparcament", kiosk: "Quiosc de begudes", police: "Atenció policial",
      buoys: "Zona de bany abalisada", bus: "Transport públic", nautical: "Activitats nàutiques", coastPath: "Camí de ronda",
      access: "Accés adaptat", bathSupport: "Suport al bany adaptat", ambulance: "Ambulància", sports: "Camps d'esports",
      naturist: "Zona naturista", sunbeds: "Lloguer de para-sols i gandules", bars: "Bars i restaurants", promenade: "Passeig marítim",
    },
    servicesSource: "Serveis segons la Generalitat de Catalunya (temporada 2026).",
    waterTitle: "Qualitat de l'aigua de bany",
    water: "En temporada, l'Agència Catalana de l'Aigua analitza l'aigua de les platges de Pals i en publica els resultats i la qualificació oficial.",
    waterLink: "Veure les anàlisis oficials (ACA)",
    nayadeLink: "Qualificació a Náyade (Ministeri de Sanitat)",
  },
  next24: { title: "Previsió per hores: properes 48 h", hint: "Llisca per veure més hores." },
  wavePeriod: (s) => `període ${s} s`,
  swell: (h, s) => `Mar de fons: ${h} m · ${s} s`,
};

const en: OfficialDict = {
  warn: {
    title: "Official AEMET warning",
    levels: { 2: "Yellow warning", 3: "Orange warning", 4: "Red warning" },
    kinds: { coastalevent: "coastal events", Wind: "wind", rain: "rain", thunderstorm: "thunderstorms", "high-temperature": "heat", "low-temperature": "cold", snow: "snow", fog: "fog" },
    zone: "Empordà",
    when: (from, to) => `From ${from} to ${to}`,
    detail: "AEMET details, in Spanish:",
    source: "Source: AEMET (Spanish Met Office), via Meteoalarm",
    zoneCoast: "It covers the coastal waters of the whole Empordà, up to 20 nautical miles offshore, including the Cap de Creus area, where the wind is much stronger than in Pals.",
    zoneLand: "It covers the Empordà area inland.",
    local: (w, g, h) => `At Pals beach during those hours: wind up to ${w}, gusts of ${g}${h ? ` and waves up to ${h} m` : ""}.`,
    calmBeach: "No strong wind is expected on the shore at Pals, but swell can reach the beach. Follow the flag.",
    calmKite: "Offshore the wind can be much stronger than on the shore. Stay close to the coast.",
    foldedGust: (g: string) => `In Pals: gusts up to ${g}`,
    verdict: (lvl, kind) => `AEMET ${lvl.toLowerCase()} for ${kind}`,
  },
  flag: {
    title: "Official flag today",
    names: { verda: "Green", groga: "Yellow", vermella: "Red", complet: "Beach full" },
    jelly: "Jellyfish",
    sea: { plana: "calm sea", arrissada: "rippled sea", marejol: "slight sea", maror: "moderate sea", "forta maror": "rough sea", brava: "very rough sea", maregassa: "high sea" },
    clarity: { transparent: "clear water", terbola: "cloudy water", "molt terbola": "very cloudy water" },
    source: "Lifeguards' report · Government of Catalonia",
    when: (d) => `Report of ${d}`,
  },
  info: {
    title: "The beach: facilities and water quality",
    season: (from, to) => `Lifeguarded beach season in 2026: ${from} to ${to}. Dogs are not allowed.`,
    sand: "Very coarse sand and a steeply shelving seabed: you are out of your depth almost at once. Keep an eye on children.",
    services: {
      lifeguards: "Lifeguards", firstAid: "First-aid post", toilets: "Toilets", showers: "Showers", adaptedToilets: "Accessible toilets",
      disabledParking: "Accessible parking", parking: "Parking", kiosk: "Drinks kiosk", police: "Police assistance",
      buoys: "Buoyed swimming area", bus: "Public transport", nautical: "Water sports", coastPath: "Coastal path",
      access: "Accessible access", bathSupport: "Assisted bathing", ambulance: "Ambulance", sports: "Sports pitches",
      naturist: "Naturist area", sunbeds: "Sunbed and parasol hire", bars: "Bars and restaurants", promenade: "Seafront promenade",
    },
    servicesSource: "Facilities according to the Government of Catalonia (2026 season).",
    waterTitle: "Bathing water quality",
    water: "During the season, the Catalan Water Agency tests the water at Pals beaches and publishes the results and the official rating.",
    waterLink: "See the official tests (ACA)",
    nayadeLink: "Rating on Náyade (Spanish Ministry of Health)",
  },
  next24: { title: "Hourly forecast: next 48 hours", hint: "Swipe to see more hours." },
  wavePeriod: (s) => `period ${s} s`,
  swell: (h, s) => `Swell: ${h} m · ${s} s`,
};

const fr: OfficialDict = {
  warn: {
    title: "Vigilance officielle de l'AEMET",
    levels: { 2: "Vigilance jaune", 3: "Vigilance orange", 4: "Vigilance rouge" },
    kinds: { coastalevent: "phénomènes côtiers", Wind: "vent", rain: "pluie", thunderstorm: "orages", "high-temperature": "chaleur", "low-temperature": "froid", snow: "neige", fog: "brouillard" },
    zone: "Empordà",
    when: (from, to) => `Du ${from} au ${to}`,
    detail: "Détail de l'AEMET, en espagnol :",
    source: "Source : AEMET (météo espagnole), via Meteoalarm",
    zoneCoast: "Elle concerne les eaux côtières de tout l'Empordà, jusqu'à 20 milles au large, y compris le cap de Creus, où le vent souffle bien plus fort qu'à Pals.",
    zoneLand: "Elle concerne l'intérieur de l'Empordà.",
    local: (w, g, h) => `Sur la plage de Pals pendant ces heures : vent jusqu'à ${w}, rafales à ${g}${h ? ` et vagues jusqu'à ${h} m` : ""}.`,
    calmBeach: "Pas de vent fort attendu sur le rivage de Pals, mais la houle peut arriver. Respectez le drapeau.",
    calmKite: "Au large, le vent peut être bien plus fort qu'au bord. Restez près de la côte.",
    foldedGust: (g: string) => `À Pals : rafales jusqu’à ${g}`,
    verdict: (lvl, kind) => `${lvl} de l'AEMET pour ${kind}`,
  },
  flag: {
    title: "Drapeau officiel aujourd'hui",
    names: { verda: "Vert", groga: "Jaune", vermella: "Rouge", complet: "Plage complète" },
    jelly: "Méduses",
    sea: { plana: "mer calme", arrissada: "mer ridée", marejol: "mer belle", maror: "mer agitée", "forta maror": "mer forte", brava: "mer très forte", maregassa: "mer grosse" },
    clarity: { transparent: "eau transparente", terbola: "eau trouble", "molt terbola": "eau très trouble" },
    source: "Rapport des sauveteurs · Generalitat de Catalogne",
    when: (d) => `Rapport du ${d}`,
  },
  info: {
    title: "La plage : services et qualité de l'eau",
    season: (from, to) => `Saison surveillée en 2026 : du ${from} au ${to}. Les chiens ne sont pas admis.`,
    sand: "Sable très grossier et fond en forte pente : on perd pied très vite. Surveillez les enfants.",
    services: {
      lifeguards: "Sauveteurs", firstAid: "Poste de secours", toilets: "Toilettes", showers: "Douches", adaptedToilets: "Toilettes adaptées",
      disabledParking: "Parking adapté", parking: "Parking", kiosk: "Kiosque à boissons", police: "Assistance policière",
      buoys: "Zone de baignade balisée", bus: "Transports en commun", nautical: "Activités nautiques", coastPath: "Sentier côtier",
      access: "Accès adapté", bathSupport: "Aide à la baignade adaptée", ambulance: "Ambulance", sports: "Terrains de sport",
      naturist: "Zone naturiste", sunbeds: "Location de parasols et transats", bars: "Bars et restaurants", promenade: "Promenade du front de mer",
    },
    servicesSource: "Services selon la Generalitat de Catalogne (saison 2026).",
    waterTitle: "Qualité de l'eau de baignade",
    water: "En saison, l'Agence catalane de l'eau analyse l'eau des plages de Pals et publie les résultats et le classement officiel.",
    waterLink: "Voir les analyses officielles (ACA)",
    nayadeLink: "Classement sur Náyade (ministère espagnol de la Santé)",
  },
  next24: { title: "Prévisions heure par heure : 48 h", hint: "Faites glisser pour voir plus d'heures." },
  wavePeriod: (s) => `période ${s} s`,
  swell: (h, s) => `Houle : ${h} m · ${s} s`,
};

const de: OfficialDict = {
  warn: {
    title: "Offizielle Warnung der AEMET",
    levels: { 2: "Gelbe Warnung", 3: "Orange Warnung", 4: "Rote Warnung" },
    kinds: { coastalevent: "Küstenereignisse", Wind: "Wind", rain: "Regen", thunderstorm: "Gewitter", "high-temperature": "Hitze", "low-temperature": "Kälte", snow: "Schnee", fog: "Nebel" },
    zone: "Empordà",
    when: (from, to) => `Von ${from} bis ${to}`,
    detail: "Details der AEMET, auf Spanisch:",
    source: "Quelle: AEMET (spanischer Wetterdienst), über Meteoalarm",
    zoneCoast: "Sie gilt für die Küstengewässer des gesamten Empordà bis 20 Seemeilen vor der Küste, einschließlich des Cap de Creus, wo der Wind viel stärker weht als in Pals.",
    zoneLand: "Sie gilt für das Landesinnere des Empordà.",
    local: (w, g, h) => `Am Strand von Pals in diesen Stunden: Wind bis ${w}, Böen bis ${g}${h ? ` und Wellen bis ${h} m` : ""}.`,
    calmBeach: "Am Ufer von Pals wird kein starker Wind erwartet, aber Dünung kann den Strand erreichen. Achten Sie auf die Flagge.",
    calmKite: "Draußen auf dem Meer kann der Wind viel stärker sein als am Ufer. Bleiben Sie in Küstennähe.",
    foldedGust: (g: string) => `In Pals: Böen bis ${g}`,
    verdict: (lvl, kind) => `${lvl} der AEMET wegen ${kind}`,
  },
  flag: {
    title: "Offizielle Flagge heute",
    names: { verda: "Grün", groga: "Gelb", vermella: "Rot", complet: "Strand voll" },
    jelly: "Quallen",
    sea: { plana: "ruhige See", arrissada: "gekräuselte See", marejol: "leichte See", maror: "mäßige See", "forta maror": "grobe See", brava: "sehr grobe See", maregassa: "hohe See" },
    clarity: { transparent: "klares Wasser", terbola: "trübes Wasser", "molt terbola": "sehr trübes Wasser" },
    source: "Bericht der Rettungsschwimmer · Regierung Kataloniens",
    when: (d) => `Bericht vom ${d}`,
  },
  info: {
    title: "Der Strand: Einrichtungen und Wasserqualität",
    season: (from, to) => `Bewachte Badesaison 2026: ${from} bis ${to}. Hunde sind nicht erlaubt.`,
    sand: "Sehr grober Sand und steil abfallender Grund: Man verliert schnell den Boden unter den Füßen. Kinder im Auge behalten.",
    services: {
      lifeguards: "Rettungsschwimmer", firstAid: "Erste-Hilfe-Station", toilets: "Toiletten", showers: "Duschen", adaptedToilets: "Barrierefreie Toiletten",
      disabledParking: "Behindertenparkplätze", parking: "Parkplatz", kiosk: "Getränkekiosk", police: "Polizei",
      buoys: "Mit Bojen markierter Badebereich", bus: "Öffentlicher Verkehr", nautical: "Wassersport", coastPath: "Küstenweg",
      access: "Barrierefreier Zugang", bathSupport: "Badehilfe für Menschen mit Behinderung", ambulance: "Krankenwagen", sports: "Sportplätze",
      naturist: "FKK-Bereich", sunbeds: "Verleih von Sonnenschirmen und Liegen", bars: "Bars und Restaurants", promenade: "Strandpromenade",
    },
    servicesSource: "Einrichtungen laut Regierung Kataloniens (Saison 2026).",
    waterTitle: "Badewasserqualität",
    water: "In der Saison untersucht die Katalanische Wasserbehörde das Wasser an den Stränden von Pals und veröffentlicht die Ergebnisse und die offizielle Einstufung.",
    waterLink: "Offizielle Analysen ansehen (ACA)",
    nayadeLink: "Einstufung bei Náyade (spanisches Gesundheitsministerium)",
  },
  next24: { title: "Stündliche Vorhersage: nächste 48 h", hint: "Wischen, um mehr Stunden zu sehen." },
  wavePeriod: (s) => `Periode ${s} s`,
  swell: (h, s) => `Dünung: ${h} m · ${s} s`,
};

const nl: OfficialDict = {
  warn: {
    title: "Officiële waarschuwing van AEMET",
    levels: { 2: "Code geel", 3: "Code oranje", 4: "Code rood" },
    kinds: { coastalevent: "kustverschijnselen", Wind: "wind", rain: "regen", thunderstorm: "onweer", "high-temperature": "hitte", "low-temperature": "kou", snow: "sneeuw", fog: "mist" },
    zone: "Empordà",
    when: (from, to) => `Van ${from} tot ${to}`,
    detail: "Details van AEMET, in het Spaans:",
    source: "Bron: AEMET (Spaanse weerdienst), via Meteoalarm",
    zoneCoast: "Ze geldt voor de kustwateren van de hele Empordà, tot 20 zeemijl uit de kust, inclusief Cap de Creus, waar het veel harder waait dan in Pals.",
    zoneLand: "Ze geldt voor het binnenland van de Empordà.",
    local: (w, g, h) => `Op het strand van Pals in die uren: wind tot ${w}, windstoten tot ${g}${h ? ` en golven tot ${h} m` : ""}.`,
    calmBeach: "Aan de waterkant van Pals wordt geen harde wind verwacht, maar deining kan het strand bereiken. Let op de vlag.",
    calmKite: "Verder op zee kan het veel harder waaien dan aan de kant. Blijf dicht bij de kust.",
    foldedGust: (g: string) => `In Pals: windstoten tot ${g}`,
    verdict: (lvl, kind) => `${lvl} van AEMET voor ${kind}`,
  },
  flag: {
    title: "Officiële vlag vandaag",
    names: { verda: "Groen", groga: "Geel", vermella: "Rood", complet: "Strand vol" },
    jelly: "Kwallen",
    sea: { plana: "kalme zee", arrissada: "rimpelende zee", marejol: "lichte zee", maror: "matige zee", "forta maror": "ruwe zee", brava: "zeer ruwe zee", maregassa: "hoge zee" },
    clarity: { transparent: "helder water", terbola: "troebel water", "molt terbola": "zeer troebel water" },
    source: "Rapport van de strandwacht · Regering van Catalonië",
    when: (d) => `Rapport van ${d}`,
  },
  info: {
    title: "Het strand: voorzieningen en waterkwaliteit",
    season: (from, to) => `Bewaakt strandseizoen 2026: ${from} tot ${to}. Honden zijn niet toegestaan.`,
    sand: "Zeer grof zand en een steil aflopende bodem: je staat snel niet meer. Let goed op kinderen.",
    services: {
      lifeguards: "Strandwacht", firstAid: "EHBO-post", toilets: "Toiletten", showers: "Douches", adaptedToilets: "Aangepaste toiletten",
      disabledParking: "Invalidenparkeerplaatsen", parking: "Parkeerplaats", kiosk: "Drankenkiosk", police: "Politie",
      buoys: "Zwemzone met boeien", bus: "Openbaar vervoer", nautical: "Watersport", coastPath: "Kustpad",
      access: "Toegankelijke ingang", bathSupport: "Hulp bij zwemmen voor mensen met een beperking", ambulance: "Ambulance", sports: "Sportvelden",
      naturist: "Naturistengedeelte", sunbeds: "Verhuur van parasols en ligbedden", bars: "Bars en restaurants", promenade: "Boulevard",
    },
    servicesSource: "Voorzieningen volgens de regering van Catalonië (seizoen 2026).",
    waterTitle: "Kwaliteit van het zwemwater",
    water: "In het seizoen onderzoekt het Catalaanse Waterbureau het water van de stranden van Pals en publiceert de resultaten en de officiële beoordeling.",
    waterLink: "Bekijk de officiële metingen (ACA)",
    nayadeLink: "Beoordeling op Náyade (Spaans ministerie van Volksgezondheid)",
  },
  next24: { title: "Verwachting per uur: komende 48 uur", hint: "Veeg om meer uren te zien." },
  wavePeriod: (s) => `periode ${s} s`,
  swell: (h, s) => `Deining: ${h} m · ${s} s`,
};

export const OFFICIAL: Record<Lang, OfficialDict> = { es, ca, en, fr, de, nl };
