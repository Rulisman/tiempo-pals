import type { Lang } from "./i18n";

/* Página de kitesurf y windsurf (/[lang]/kitesurf-windsurf).
   Normas y temporada: solo lo que dicen las fuentes oficiales enlazadas en SOURCES. Revisado: REVIEWED. */

export const REVIEWED = "2026-12-28";

/* La Platja de Pals mira al mar hacia el este (≈ 80°). Ángulo entre el viento y la perpendicular a la playa:
   0 = de mar hacia la playa, 180 = de tierra hacia mar adentro. */
export const SHORE_NORMAL = 80;
export const relAngle = (dir: number) => Math.abs(((dir - SHORE_NORMAL + 540) % 360) - 180);
/* 0 de mar · 1 lateral desde el mar · 2 lateral · 3 lateral desde tierra · 4 de tierra */
export const relClass = (dir: number) => {
  const a = relAngle(dir);
  return a <= 30 ? 0 : a <= 67 ? 1 : a <= 112 ? 2 : a <= 150 ? 3 : 4;
};

/* Veredicto de una hora: 0 poco viento · 1 navegable · 2 fuerte · 3 racheado · 4 de tierra (peligroso) */
export function hourVerdict(kn: number, gustKn: number, dir: number) {
  if (relClass(dir) >= 3 && kn >= 8) return 4;
  if (kn < 10) return 0;
  if (gustKn - kn >= 12 || gustKn > kn * 1.7) return 3;
  if (kn > 25 || gustKn > 32) return 2;
  return 1;
}
export const VERDICT_COLORS = ["#64748b", "#22c55e", "#f59e0b", "#fb923c", "#ef4444"];
export const KMH_PER_KN = 1.852;

/* Dirección del viento (de donde viene) para la tabla de vientos de Pals: N, NE, E, SE, S, SW, W, NW */
export const WIND_DIRS = [0, 45, 90, 135, 180, 225, 270, 315];

export const SOURCES = {
  tourism: {
    ca: "https://www.visitpals.com/ca/que-fer/esports-nautics/",
    es: "https://www.visitpals.com/es/que-hacer/deportes-nauticos/",
    en: "https://www.visitpals.com/en/what-to-do/water-sports/",
    fr: "https://www.visitpals.com/fr/que-faire/sports-nautiques/",
    de: "https://www.visitpals.com/de/was-gibt-es-zu-tun/wassersport/",
    nl: "https://www.visitpals.com/nl/wat-te-doen/watersporten/",
  } as Record<Lang, string>,
  council: "https://www.pals.cat/ca/arees/platges/",
  lifeguards: "https://www.pals.cat/ca/actualitat/balanc-del-socorrisme-a-les-platges-de-pals-durant-l-estiu-2026/",
  generalitat: "http://www.gencat.cat/territori/pla_usos_platges/criteris.pdf",
  park: "https://www.boe.es/buscar/doc.php?id=BOE-A-2010-10214",
};

const es = {
  nav: "Kitesurf y windsurf",
  title: "Kitesurf y windsurf en Pals: viento hoy, zonas y normas",
  description:
    "Viento en nudos hora a hora para kitesurf, windsurf y wing en la Platja de Pals, qué vientos son peligrosos, dónde se entra al agua y qué normas hay en verano.",
  h1: "Kitesurf y windsurf en Pals",
  intro:
    "Previsión de viento en nudos para navegar en la Platja de Pals, con aviso cuando el viento sopla de tierra, y lo que hay que saber de zonas, temporada y normas.",
  live: {
    title: "Viento para navegar",
    loading: "Cargando la previsión de viento…",
    error: "No he podido cargar la previsión. Vuelve a intentarlo en un rato.",
    now: "Ahora",
    gust: "rachas",
    waves: "olas",
    best: "Mejor franja",
    bestNone: "Sin horas navegables",
    hint: "Viento medio y rachas en nudos, de 9 a 20 h. La flecha indica hacia dónde sopla.",
    verdicts: ["Poco viento", "Navegable", "Fuerte", "Racheado", "De tierra: peligroso"],
    verdictTips: [
      "Menos de 10 nudos: justo para wing o windsurf con vela grande.",
      "Entre 10 y 25 nudos, sin rachas fuertes y sin viento de tierra.",
      "Más de 25 nudos o rachas de más de 32: solo para expertos.",
      "Rachas mucho más fuertes que el viento medio: cuidado con los golpes de viento.",
      "El viento empuja mar adentro. Si rompes material o cae el viento, no vuelves a la playa.",
    ],
    rel: ["de mar, hacia la playa", "lateral desde el mar", "lateral, paralelo a la playa", "lateral desde tierra", "de tierra, hacia mar adentro"],
    season: "Del 1 de junio al 30 de septiembre el kitesurf está restringido en Pals y solo se puede entrar y salir del agua por los canales balizados.",
  },
  climate: {
    title: "¿Cuándo hay viento en Pals?",
    intro: (span: string) =>
      `Porcentaje de días con al menos 3 horas de viento navegable entre las 10 y las 19 h (${span}). Los modelos suelen quedarse cortos en la costa: úsalo para comparar meses, no como cifra exacta.`,
    cols: ["Mes", "≥ 12 nudos", "≥ 16 nudos", "Viento más habitual"],
    summary: (best: string, summer: string) =>
      `Los meses con más días de viento son ${best}. En verano manda el viento del sur por la tarde (${summer}); el resto del año, la tramontana.`,
  },
  where: {
    title: "Dónde navegar",
    paras: [
      "La Platja de Pals tiene 3,5 km y dos tramos: la Platja del Grau, al norte, y la Platja Gran, al sur. Según la oficina de turismo de Pals, las dos sirven para los deportes náuticos, pero sobre todo el Grau, donde están las escuelas y el club de vela.",
      "El tramo frente a las antiguas antenas de Radio Liberty es amplio y despejado. Al norte, la playa linda con la desembocadura del Ter, dentro del Parque Natural del Montgrí, les Medes i el Baix Ter: respeta las dunas y las zonas cerradas.",
    ],
  },
  rules: {
    title: "Temporada y normas",
    items: [
      { t: "Kitesurf, del 1 de junio al 30 de septiembre", d: "La oficina de turismo de Pals indica que el kitesurf está restringido en esas fechas, cuando la playa está más llena. Los demás deportes se pueden practicar todo el año.", src: "tourism" },
      { t: "Playa balizada, del 1 de junio al 30 de septiembre", d: "En esas fechas la zona de baño está delimitada con boyas. Para entrar y salir del agua con tabla o vela hay que usar los canales balizados; navegar dentro de la zona de baño no está permitido.", src: "council" },
      { t: "No te bañes en el canal", d: "En verano de 2026 los socorristas hicieron 243 avisos por tablas, velas y kites dentro de la zona de baño, y 98 a bañistas que estaban en el canal de embarcaciones.", src: "lifeguards" },
      { t: "Socorristas, del 15 de junio al 30 de septiembre", d: "Fuera de esas fechas no hay vigilancia en la playa: no salgas solo y avisa a alguien de cuándo vuelves.", src: "council" },
    ],
    contact: "Para saber la zona y las condiciones vigentes este año, pregunta al Ayuntamiento de Pals: platges@pals.cat · 972 63 61 61.",
  },
  winds: {
    title: "Qué viento sirve en Pals",
    intro: "La playa mira al este. Por eso el mismo viento puede ser perfecto o peligroso según de dónde venga:",
    rows: [
      "Lateral, paralelo a la playa. El viento más habitual de invierno a primavera. Suele ser racheado y, si gira a mistral, pasa a soplar de tierra.",
      "Lateral desde el mar: de los mejores para navegar.",
      "De mar: seguro, porque empuja hacia la playa, pero levanta mar y olas.",
      "Lateral desde el mar: buenas condiciones.",
      "Lateral: el viento de las tardes de verano, más regular.",
      "Lateral desde tierra: precaución, tiende a alejarte de la orilla.",
      "De tierra: peligroso. Sale racheado y te lleva mar adentro.",
      "De tierra: peligroso, como el poniente, y a menudo fuerte.",
    ],
  },
  safety: {
    title: "Antes de salir",
    items: [
      "Mira el viento y las rachas, no solo el viento medio.",
      "No salgas con viento de tierra, aunque en la orilla parezca flojo.",
      "No navegues solo y di a alguien cuándo vas a volver.",
      "Mantente lejos de los bañistas y de la zona de baño.",
      "Emergencias: 112. Salvamento Marítimo: 900 202 202 o canal 16 de VHF.",
    ],
  },
  faq: [
    { q: "¿Se puede hacer kitesurf en Pals en verano?", a: "Del 1 de junio al 30 de septiembre el kitesurf está restringido en Pals, según la oficina de turismo municipal. Consulta al Ayuntamiento (platges@pals.cat) la zona y las condiciones de este año." },
    { q: "¿Qué viento es mejor para navegar en Pals?", a: "Los que vienen del mar o de lado: gregal, siroco, migjorn y la tramontana cuando no gira a mistral. Con viento de 10 a 25 nudos y pocas rachas hay buenas condiciones." },
    { q: "¿Qué viento es peligroso en Pals?", a: "El que sopla de tierra: poniente, mistral y en parte el garbí. Empuja mar adentro y, si cae el viento o rompes material, no puedes volver a la orilla." },
    { q: "¿Cuándo hay más viento en Pals?", a: "De enero a abril, con la tramontana, hay más días con viento navegable. En verano sopla sobre todo el viento del sur por la tarde." },
    { q: "¿Por dónde se entra al agua en verano?", a: "Del 1 de junio al 30 de septiembre, por los canales balizados. No se puede navegar dentro de la zona de baño." },
  ],
  faqTitle: "Preguntas frecuentes",
  sourceOne: "Fuente",
  sourcesTitle: "Fuentes",
  sourceNames: {
    tourism: "Oficina de turismo de Pals: deportes náuticos",
    council: "Ayuntamiento de Pals: playas",
    lifeguards: "Ayuntamiento de Pals: balance del socorrismo 2026",
    generalitat: "Generalitat de Catalunya: criterios de los planes de usos de las playas",
    park: "Ley 15/2010 del Parque Natural del Montgrí, les Medes i el Baix Ter",
  },
  reviewed: (d: string) => `Información revisada el ${d}. Las normas pueden cambiar cada temporada.`,
  homeLink: "Viento para kite y windsurf",
};

export type NauticDict = typeof es;

const ca: NauticDict = {
  nav: "Kitesurf i windsurf",
  title: "Kitesurf i windsurf a Pals: vent avui, zones i normes",
  description:
    "Vent en nusos hora a hora per a kitesurf, windsurf i wing a la Platja de Pals, quins vents són perillosos, per on s'entra a l'aigua i quines normes hi ha a l'estiu.",
  h1: "Kitesurf i windsurf a Pals",
  intro:
    "Previsió de vent en nusos per navegar a la Platja de Pals, amb avís quan el vent bufa de terra, i el que cal saber de zones, temporada i normes.",
  live: {
    title: "Vent per navegar",
    loading: "Carregant la previsió de vent…",
    error: "No he pogut carregar la previsió. Torna-ho a provar d'aquí a una estona.",
    now: "Ara",
    gust: "ràfegues",
    waves: "onades",
    best: "Millor franja",
    bestNone: "Sense hores navegables",
    hint: "Vent mitjà i ràfegues en nusos, de 9 a 20 h. La fletxa indica cap a on bufa.",
    verdicts: ["Poc vent", "Navegable", "Fort", "Ratxat", "De terra: perillós"],
    verdictTips: [
      "Menys de 10 nusos: just per a wing o windsurf amb vela gran.",
      "Entre 10 i 25 nusos, sense ràfegues fortes i sense vent de terra.",
      "Més de 25 nusos o ràfegues de més de 32: només per a experts.",
      "Ràfegues molt més fortes que el vent mitjà: compte amb els cops de vent.",
      "El vent empeny mar endins. Si trenques material o cau el vent, no tornes a la platja.",
    ],
    rel: ["de mar, cap a la platja", "lateral des del mar", "lateral, paral·lel a la platja", "lateral des de terra", "de terra, cap a mar endins"],
    season: "De l'1 de juny al 30 de setembre el kitesurf està restringit a Pals i només es pot entrar i sortir de l'aigua pels canals abalisats.",
  },
  climate: {
    title: "Quan fa vent a Pals?",
    intro: (span) =>
      `Percentatge de dies amb almenys 3 hores de vent navegable entre les 10 i les 19 h (${span}). Els models acostumen a quedar-se curts a la costa: fes-lo servir per comparar mesos, no com a xifra exacta.`,
    cols: ["Mes", "≥ 12 nusos", "≥ 16 nusos", "Vent més habitual"],
    summary: (best, summer) =>
      `Els mesos amb més dies de vent són ${best}. A l'estiu mana el vent del sud a la tarda (${summer}); la resta de l'any, la tramuntana.`,
  },
  where: {
    title: "On navegar",
    paras: [
      "La Platja de Pals fa 3,5 km i té dos trams: la Platja del Grau, al nord, i la Platja Gran, al sud. Segons l'oficina de turisme de Pals, totes dues serveixen per als esports nàutics, però sobretot el Grau, on hi ha les escoles i el club de vela.",
      "El tram davant de les antigues antenes de Ràdio Liberty és ampli i obert. Al nord, la platja limita amb la desembocadura del Ter, dins del Parc Natural del Montgrí, les Medes i el Baix Ter: respecta les dunes i les zones tancades.",
    ],
  },
  rules: {
    title: "Temporada i normes",
    items: [
      { t: "Kitesurf, de l'1 de juny al 30 de setembre", d: "L'oficina de turisme de Pals indica que el kitesurf està restringit en aquestes dates, quan la platja és més plena. La resta d'esports es poden practicar tot l'any.", src: "tourism" },
      { t: "Platja abalisada, de l'1 de juny al 30 de setembre", d: "En aquestes dates la zona de bany està delimitada amb boies. Per entrar i sortir de l'aigua amb taula o vela cal fer servir els canals abalisats; navegar dins la zona de bany no està permès.", src: "council" },
      { t: "No et banyis al canal", d: "L'estiu del 2026 els socorristes van fer 243 avisos per taules, veles i kites dins la zona de bany, i 98 a banyistes que eren al canal d'embarcacions.", src: "lifeguards" },
      { t: "Socorristes, del 15 de juny al 30 de setembre", d: "Fora d'aquestes dates no hi ha vigilància a la platja: no surtis sol i avisa algú de quan tornaràs.", src: "council" },
    ],
    contact: "Per saber la zona i les condicions vigents aquest any, pregunta a l'Ajuntament de Pals: platges@pals.cat · 972 63 61 61.",
  },
  winds: {
    title: "Quin vent serveix a Pals",
    intro: "La platja mira a l'est. Per això el mateix vent pot ser perfecte o perillós segons d'on vingui:",
    rows: [
      "Lateral, paral·lel a la platja. El vent més habitual d'hivern a primavera. Sol ser ratxat i, si gira a mestral, passa a bufar de terra.",
      "Lateral des del mar: dels millors per navegar.",
      "De mar: segur, perquè empeny cap a la platja, però aixeca mar i onades.",
      "Lateral des del mar: bones condicions.",
      "Lateral: el vent de les tardes d'estiu, més regular.",
      "Lateral des de terra: precaució, tendeix a allunyar-te de la vora.",
      "De terra: perillós. Surt ratxat i t'emporta mar endins.",
      "De terra: perillós, com el ponent, i sovint fort.",
    ],
  },
  safety: {
    title: "Abans de sortir",
    items: [
      "Mira el vent i les ràfegues, no només el vent mitjà.",
      "No surtis amb vent de terra, encara que a la vora sembli fluix.",
      "No naveguis sol i digues a algú quan tornaràs.",
      "Mantén-te lluny dels banyistes i de la zona de bany.",
      "Emergències: 112. Salvament Marítim: 900 202 202 o canal 16 de VHF.",
    ],
  },
  faq: [
    { q: "Es pot fer kitesurf a Pals a l'estiu?", a: "De l'1 de juny al 30 de setembre el kitesurf està restringit a Pals, segons l'oficina de turisme municipal. Consulta a l'Ajuntament (platges@pals.cat) la zona i les condicions d'aquest any." },
    { q: "Quin vent és millor per navegar a Pals?", a: "Els que vénen del mar o de costat: gregal, xaloc, migjorn i la tramuntana quan no gira a mestral. Amb vent de 10 a 25 nusos i poques ràfegues hi ha bones condicions." },
    { q: "Quin vent és perillós a Pals?", a: "El que bufa de terra: ponent, mestral i en part el garbí. Empeny mar endins i, si cau el vent o trenques material, no pots tornar a la vora." },
    { q: "Quan fa més vent a Pals?", a: "De gener a abril, amb la tramuntana, hi ha més dies amb vent navegable. A l'estiu bufa sobretot el vent del sud a la tarda." },
    { q: "Per on s'entra a l'aigua a l'estiu?", a: "De l'1 de juny al 30 de setembre, pels canals abalisats. No es pot navegar dins la zona de bany." },
  ],
  faqTitle: "Preguntes freqüents",
  sourceOne: "Font",
  sourcesTitle: "Fonts",
  sourceNames: {
    tourism: "Oficina de turisme de Pals: esports nàutics",
    council: "Ajuntament de Pals: platges",
    lifeguards: "Ajuntament de Pals: balanç del socorrisme 2026",
    generalitat: "Generalitat de Catalunya: criteris dels plans d'usos de les platges",
    park: "Llei 15/2010 del Parc Natural del Montgrí, les Medes i el Baix Ter",
  },
  reviewed: (d) => `Informació revisada el ${d}. Les normes poden canviar cada temporada.`,
  homeLink: "Vent per a kite i windsurf",
};

const en: NauticDict = {
  nav: "Kitesurf & windsurf",
  title: "Kitesurfing and Windsurfing in Pals: Wind, Zones and Rules",
  description:
    "Hourly wind in knots for kitesurfing, windsurfing and wing foiling at Pals beach, which winds are dangerous, where to launch and the summer rules.",
  h1: "Kitesurfing and windsurfing in Pals",
  intro:
    "A wind forecast in knots for riding at Platja de Pals, with a warning when the wind blows offshore, plus what you need to know about zones, season and rules.",
  live: {
    title: "Wind for riding",
    loading: "Loading the wind forecast…",
    error: "I couldn't load the forecast. Please try again later.",
    now: "Now",
    gust: "gusts",
    waves: "waves",
    best: "Best window",
    bestNone: "No rideable hours",
    hint: "Average wind and gusts in knots, 9 am to 8 pm. The arrow shows where the wind blows to.",
    verdicts: ["Light", "Rideable", "Strong", "Gusty", "Offshore: dangerous"],
    verdictTips: [
      "Under 10 knots: only enough for wing or windsurf with a big sail.",
      "Between 10 and 25 knots, without strong gusts or offshore wind.",
      "Over 25 knots or gusts above 32: experts only.",
      "Gusts much stronger than the average wind: watch out for sudden squalls.",
      "The wind pushes you out to sea. If your gear breaks or the wind drops, you won't get back to the beach.",
    ],
    rel: ["onshore, towards the beach", "cross-onshore", "cross-shore, along the beach", "cross-offshore", "offshore, out to sea"],
    season: "From 1 June to 30 September kitesurfing is restricted in Pals, and you may only enter and leave the water through the buoyed channels.",
  },
  climate: {
    title: "When is it windy in Pals?",
    intro: (span) =>
      `Share of days with at least 3 hours of rideable wind between 10 am and 7 pm (${span}). Models tend to underestimate coastal wind: use this to compare months, not as an exact figure.`,
    cols: ["Month", "≥ 12 knots", "≥ 16 knots", "Most common wind"],
    summary: (best, summer) =>
      `The months with the most windy days are ${best}. In summer the southerly afternoon wind dominates (${summer}); the rest of the year, the tramontana.`,
  },
  where: {
    title: "Where to ride",
    paras: [
      "Pals beach is 3.5 km long, with two sections: Platja del Grau to the north and Platja Gran to the south. According to the Pals tourist office, both are good for water sports, but especially Grau, where the schools and the sailing club are.",
      "The stretch in front of the former Radio Liberty antennas is wide and open. To the north, the beach borders the mouth of the river Ter, inside the Montgrí, Medes Islands and Baix Ter Natural Park: respect the dunes and fenced-off areas.",
    ],
  },
  rules: {
    title: "Season and rules",
    items: [
      { t: "Kitesurfing, 1 June to 30 September", d: "The Pals tourist office says kitesurfing is restricted on these dates, when the beach is busiest. Other water sports can be practised all year round.", src: "tourism" },
      { t: "Buoyed beach, 1 June to 30 September", d: "On these dates the swimming area is marked with buoys. To enter and leave the water with a board or sail you must use the buoyed channels; riding inside the swimming area is not allowed.", src: "council" },
      { t: "Don't swim in the channel", d: "In summer 2026 lifeguards gave 243 warnings for boards, sails and kites inside the swimming area, and 98 to swimmers who were in the boat channel.", src: "lifeguards" },
      { t: "Lifeguards, 15 June to 30 September", d: "Outside these dates the beach is not supervised: don't go out alone and tell someone when you'll be back.", src: "council" },
    ],
    contact: "For this year's zone and conditions, ask Pals town council: platges@pals.cat · +34 972 63 61 61.",
  },
  winds: {
    title: "Which wind works in Pals",
    intro: "The beach faces east, so the same wind can be perfect or dangerous depending on where it comes from:",
    rows: [
      "Cross-shore, along the beach. The most common wind from winter to spring. Often gusty, and if it veers to mistral it turns offshore.",
      "Cross-onshore: one of the best for riding.",
      "Onshore: safe, as it pushes you to the beach, but it builds chop and waves.",
      "Cross-onshore: good conditions.",
      "Cross-shore: the summer afternoon wind, more steady.",
      "Cross-offshore: take care, it tends to carry you away from the shore.",
      "Offshore: dangerous. Gusty, and it carries you out to sea.",
      "Offshore: dangerous, like the westerly, and often strong.",
    ],
  },
  safety: {
    title: "Before you go out",
    items: [
      "Check the gusts, not just the average wind.",
      "Don't go out in offshore wind, even if it feels light on the beach.",
      "Don't ride alone, and tell someone when you'll be back.",
      "Keep well away from swimmers and the swimming area.",
      "Emergencies: 112. Spanish Maritime Rescue: +34 900 202 202 or VHF channel 16.",
    ],
  },
  faq: [
    { q: "Can you kitesurf in Pals in summer?", a: "From 1 June to 30 September kitesurfing is restricted in Pals, according to the town's tourist office. Ask the council (platges@pals.cat) about this year's zone and conditions." },
    { q: "Which wind is best for riding in Pals?", a: "Onshore and cross-shore winds: gregal, sirocco, the southerly migjorn and the tramontana when it doesn't veer to mistral. 10 to 25 knots with few gusts gives good conditions." },
    { q: "Which wind is dangerous in Pals?", a: "Offshore wind: the westerly, the mistral and partly the garbí. It pushes you out to sea, and if the wind drops or your gear breaks you can't get back." },
    { q: "When is it windiest in Pals?", a: "From January to April, with the tramontana, there are more days with rideable wind. In summer the southerly afternoon wind dominates." },
    { q: "Where do you launch in summer?", a: "From 1 June to 30 September, through the buoyed channels. Riding inside the swimming area is not allowed." },
  ],
  faqTitle: "Frequently asked questions",
  sourceOne: "Source",
  sourcesTitle: "Sources",
  sourceNames: {
    tourism: "Pals tourist office: water sports",
    council: "Pals town council: beaches (Catalan)",
    lifeguards: "Pals town council: 2026 lifeguard report (Catalan)",
    generalitat: "Government of Catalonia: beach-use plan criteria (Catalan)",
    park: "Law 15/2010 on the Montgrí, Medes Islands and Baix Ter Natural Park (Spanish)",
  },
  reviewed: (d) => `Information reviewed on ${d}. Rules may change each season.`,
  homeLink: "Wind for kite and windsurf",
};

const fr: NauticDict = {
  nav: "Kitesurf et windsurf",
  title: "Kitesurf et windsurf à Pals : vent du jour, zones et règles",
  description:
    "Vent en nœuds heure par heure pour le kitesurf, le windsurf et le wing à la plage de Pals, les vents dangereux, où mettre à l'eau et les règles en été.",
  h1: "Kitesurf et windsurf à Pals",
  intro:
    "Les prévisions de vent en nœuds pour naviguer à la plage de Pals, avec une alerte quand le vent souffle de terre, et l'essentiel sur les zones, la saison et les règles.",
  live: {
    title: "Le vent pour naviguer",
    loading: "Chargement des prévisions de vent…",
    error: "Impossible de charger les prévisions. Réessayez plus tard.",
    now: "Maintenant",
    gust: "rafales",
    waves: "vagues",
    best: "Meilleur créneau",
    bestNone: "Aucune heure navigable",
    hint: "Vent moyen et rafales en nœuds, de 9 h à 20 h. La flèche indique où va le vent.",
    verdicts: ["Peu de vent", "Navigable", "Fort", "Rafaleux", "De terre : dangereux"],
    verdictTips: [
      "Moins de 10 nœuds : juste assez pour le wing ou le windsurf avec une grande voile.",
      "Entre 10 et 25 nœuds, sans fortes rafales ni vent de terre.",
      "Plus de 25 nœuds ou rafales au-delà de 32 : réservé aux experts.",
      "Rafales bien plus fortes que le vent moyen : attention aux coups de vent.",
      "Le vent pousse vers le large. Si le matériel casse ou si le vent tombe, vous ne revenez pas à la plage.",
    ],
    rel: ["de mer, vers la plage", "travers de mer", "travers, parallèle à la plage", "travers de terre", "de terre, vers le large"],
    season: "Du 1er juin au 30 septembre, le kitesurf est restreint à Pals et l'on ne peut entrer et sortir de l'eau que par les chenaux balisés.",
  },
  climate: {
    title: "Quand y a-t-il du vent à Pals ?",
    intro: (span) =>
      `Part des jours avec au moins 3 heures de vent navigable entre 10 h et 19 h (${span}). Les modèles sous-estiment souvent le vent sur la côte : utilisez ces chiffres pour comparer les mois, pas comme valeurs exactes.`,
    cols: ["Mois", "≥ 12 nœuds", "≥ 16 nœuds", "Vent le plus fréquent"],
    summary: (best, summer) =>
      `Les mois les plus ventés sont ${best}. En été, c'est le vent du sud de l'après-midi qui domine (${summer}) ; le reste de l'année, la tramontane.`,
  },
  where: {
    title: "Où naviguer",
    paras: [
      "La plage de Pals mesure 3,5 km et compte deux parties : la Platja del Grau au nord et la Platja Gran au sud. Selon l'office de tourisme de Pals, les deux conviennent aux sports nautiques, surtout le Grau, où se trouvent les écoles et le club de voile.",
      "La portion face aux anciennes antennes de Radio Liberty est large et dégagée. Au nord, la plage touche l'embouchure du Ter, dans le parc naturel du Montgrí, des îles Medes et du Baix Ter : respectez les dunes et les zones fermées.",
    ],
  },
  rules: {
    title: "Saison et règles",
    items: [
      { t: "Kitesurf, du 1er juin au 30 septembre", d: "L'office de tourisme de Pals indique que le kitesurf est restreint à ces dates, quand la plage est la plus fréquentée. Les autres sports se pratiquent toute l'année.", src: "tourism" },
      { t: "Plage balisée, du 1er juin au 30 septembre", d: "À ces dates, la zone de baignade est délimitée par des bouées. Pour entrer et sortir de l'eau avec une planche ou une voile, il faut passer par les chenaux balisés ; naviguer dans la zone de baignade est interdit.", src: "council" },
      { t: "Ne vous baignez pas dans le chenal", d: "À l'été 2026, les sauveteurs ont donné 243 avertissements pour des planches, voiles et kites dans la zone de baignade, et 98 à des baigneurs qui se trouvaient dans le chenal des embarcations.", src: "lifeguards" },
      { t: "Sauveteurs, du 15 juin au 30 septembre", d: "En dehors de ces dates, la plage n'est pas surveillée : ne sortez pas seul et prévenez quelqu'un de votre retour.", src: "council" },
    ],
    contact: "Pour la zone et les conditions en vigueur cette année, renseignez-vous auprès de la mairie de Pals : platges@pals.cat · +34 972 63 61 61.",
  },
  winds: {
    title: "Quel vent convient à Pals",
    intro: "La plage est orientée à l'est : le même vent peut être parfait ou dangereux selon sa provenance :",
    rows: [
      "Travers, parallèle à la plage. Le vent le plus fréquent de l'hiver au printemps. Souvent rafaleux ; s'il tourne au mistral, il devient de terre.",
      "Travers de mer : l'un des meilleurs pour naviguer.",
      "De mer : sûr, car il pousse vers la plage, mais il lève du clapot et des vagues.",
      "Travers de mer : bonnes conditions.",
      "Travers : le vent des après-midi d'été, plus régulier.",
      "Travers de terre : prudence, il tend à vous éloigner du bord.",
      "De terre : dangereux. Rafaleux, il vous emporte vers le large.",
      "De terre : dangereux, comme le vent d'ouest, et souvent fort.",
    ],
  },
  safety: {
    title: "Avant de partir",
    items: [
      "Regardez les rafales, pas seulement le vent moyen.",
      "Ne sortez pas par vent de terre, même s'il semble faible sur la plage.",
      "Ne naviguez pas seul et dites à quelqu'un quand vous rentrez.",
      "Restez loin des baigneurs et de la zone de baignade.",
      "Urgences : 112. Sauvetage en mer espagnol : +34 900 202 202 ou canal VHF 16.",
    ],
  },
  faq: [
    { q: "Peut-on faire du kitesurf à Pals en été ?", a: "Du 1er juin au 30 septembre, le kitesurf est restreint à Pals, selon l'office de tourisme municipal. Demandez à la mairie (platges@pals.cat) la zone et les conditions de cette année." },
    { q: "Quel vent est le meilleur pour naviguer à Pals ?", a: "Les vents de mer et de travers : gregal, sirocco, migjorn et la tramontane quand elle ne tourne pas au mistral. De 10 à 25 nœuds avec peu de rafales, les conditions sont bonnes." },
    { q: "Quel vent est dangereux à Pals ?", a: "Le vent de terre : vent d'ouest, mistral et en partie le garbí. Il pousse vers le large et, si le vent tombe ou si le matériel casse, impossible de revenir." },
    { q: "Quand y a-t-il le plus de vent à Pals ?", a: "De janvier à avril, avec la tramontane, les jours de vent navigable sont plus nombreux. En été, c'est surtout le vent du sud de l'après-midi." },
    { q: "Où mettre à l'eau en été ?", a: "Du 1er juin au 30 septembre, par les chenaux balisés. Il est interdit de naviguer dans la zone de baignade." },
  ],
  faqTitle: "Questions fréquentes",
  sourceOne: "Source",
  sourcesTitle: "Sources",
  sourceNames: {
    tourism: "Office de tourisme de Pals : sports nautiques",
    council: "Mairie de Pals : plages (en catalan)",
    lifeguards: "Mairie de Pals : bilan des sauveteurs 2026 (en catalan)",
    generalitat: "Generalitat de Catalogne : critères des plans d'usage des plages (en catalan)",
    park: "Loi 15/2010 du parc naturel du Montgrí, des îles Medes et du Baix Ter (en espagnol)",
  },
  reviewed: (d) => `Informations vérifiées le ${d}. Les règles peuvent changer chaque saison.`,
  homeLink: "Le vent pour le kite et le windsurf",
};

const de: NauticDict = {
  nav: "Kitesurfen & Windsurfen",
  title: "Kitesurfen und Windsurfen in Pals: Wind, Zonen und Regeln",
  description:
    "Wind in Knoten Stunde für Stunde zum Kitesurfen, Windsurfen und Wingfoilen am Strand von Pals, gefährliche Windrichtungen, Einstieg und Regeln im Sommer.",
  h1: "Kitesurfen und Windsurfen in Pals",
  intro:
    "Die Windvorhersage in Knoten für den Strand von Pals, mit Warnung bei ablandigem Wind, und das Wichtigste zu Zonen, Saison und Regeln.",
  live: {
    title: "Wind zum Surfen",
    loading: "Windvorhersage wird geladen…",
    error: "Die Vorhersage konnte nicht geladen werden. Bitte später erneut versuchen.",
    now: "Jetzt",
    gust: "Böen",
    waves: "Wellen",
    best: "Bestes Zeitfenster",
    bestNone: "Keine fahrbaren Stunden",
    hint: "Mittelwind und Böen in Knoten, 9 bis 20 Uhr. Der Pfeil zeigt, wohin der Wind weht.",
    verdicts: ["Wenig Wind", "Fahrbar", "Stark", "Böig", "Ablandig: gefährlich"],
    verdictTips: [
      "Unter 10 Knoten: reicht nur zum Wingen oder Windsurfen mit großem Segel.",
      "10 bis 25 Knoten, ohne starke Böen und ohne ablandigen Wind.",
      "Über 25 Knoten oder Böen über 32: nur für Könner.",
      "Böen deutlich stärker als der Mittelwind: Vorsicht vor plötzlichen Windstößen.",
      "Der Wind treibt aufs offene Meer. Bei Materialbruch oder Flaute kommen Sie nicht zurück an den Strand.",
    ],
    rel: ["auflandig, zum Strand", "schräg auflandig", "sideshore, parallel zum Strand", "schräg ablandig", "ablandig, aufs Meer hinaus"],
    season: "Vom 1. Juni bis 30. September ist Kitesurfen in Pals eingeschränkt, und ins Wasser und heraus geht es nur durch die mit Bojen markierten Korridore.",
  },
  climate: {
    title: "Wann weht in Pals Wind?",
    intro: (span) =>
      `Anteil der Tage mit mindestens 3 Stunden fahrbarem Wind zwischen 10 und 19 Uhr (${span}). Modelle unterschätzen den Wind an der Küste oft: Nutzen Sie die Werte zum Vergleich der Monate, nicht als genaue Zahlen.`,
    cols: ["Monat", "≥ 12 Knoten", "≥ 16 Knoten", "Häufigster Wind"],
    summary: (best, summer) =>
      `Die windreichsten Monate sind ${best}. Im Sommer dominiert nachmittags der Südwind (${summer}), im Rest des Jahres der Tramontana.`,
  },
  where: {
    title: "Wo man fährt",
    paras: [
      "Der Strand von Pals ist 3,5 km lang und hat zwei Abschnitte: die Platja del Grau im Norden und die Platja Gran im Süden. Laut dem Fremdenverkehrsamt von Pals eignen sich beide für Wassersport, vor allem aber der Grau, wo die Schulen und der Segelclub liegen.",
      "Der Abschnitt vor den ehemaligen Antennen von Radio Liberty ist weit und frei. Im Norden grenzt der Strand an die Mündung des Ter im Naturpark Montgrí, Medes-Inseln und Baix Ter: Respektieren Sie die Dünen und abgesperrten Bereiche.",
    ],
  },
  rules: {
    title: "Saison und Regeln",
    items: [
      { t: "Kitesurfen, 1. Juni bis 30. September", d: "Laut dem Fremdenverkehrsamt von Pals ist Kitesurfen in dieser Zeit, wenn der Strand am vollsten ist, eingeschränkt. Die anderen Wassersportarten sind das ganze Jahr möglich.", src: "tourism" },
      { t: "Strand mit Bojen, 1. Juni bis 30. September", d: "In dieser Zeit ist der Badebereich mit Bojen abgegrenzt. Mit Brett oder Segel geht es nur durch die markierten Korridore ins Wasser und heraus; im Badebereich zu fahren ist nicht erlaubt.", src: "council" },
      { t: "Nicht im Korridor baden", d: "Im Sommer 2026 sprachen die Rettungsschwimmer 243 Verwarnungen wegen Brettern, Segeln und Kites im Badebereich aus, und 98 an Badegäste, die sich im Bootskorridor aufhielten.", src: "lifeguards" },
      { t: "Rettungsschwimmer, 15. Juni bis 30. September", d: "Außerhalb dieser Zeit ist der Strand nicht bewacht: Fahren Sie nicht allein und sagen Sie jemandem, wann Sie zurück sind.", src: "council" },
    ],
    contact: "Die in diesem Jahr geltende Zone und Bedingungen erfahren Sie bei der Gemeinde Pals: platges@pals.cat · +34 972 63 61 61.",
  },
  winds: {
    title: "Welcher Wind in Pals passt",
    intro: "Der Strand ist nach Osten ausgerichtet. Derselbe Wind kann deshalb perfekt oder gefährlich sein, je nachdem, woher er kommt:",
    rows: [
      "Sideshore, parallel zum Strand. Der häufigste Wind von Winter bis Frühjahr. Oft böig, und dreht er auf Mistral, wird er ablandig.",
      "Schräg auflandig: einer der besten Winde zum Fahren.",
      "Auflandig: sicher, weil er zum Strand drückt, aber er baut Kabbelwasser und Wellen auf.",
      "Schräg auflandig: gute Bedingungen.",
      "Sideshore: der Wind der Sommernachmittage, gleichmäßiger.",
      "Schräg ablandig: Vorsicht, er treibt Sie vom Ufer weg.",
      "Ablandig: gefährlich. Böig, und er treibt Sie aufs Meer hinaus.",
      "Ablandig: gefährlich wie der Westwind und oft stark.",
    ],
  },
  safety: {
    title: "Bevor Sie rausgehen",
    items: [
      "Achten Sie auf die Böen, nicht nur auf den Mittelwind.",
      "Gehen Sie bei ablandigem Wind nicht raus, auch wenn er am Strand schwach wirkt.",
      "Fahren Sie nicht allein und sagen Sie jemandem, wann Sie zurück sind.",
      "Halten Sie Abstand zu Badegästen und zum Badebereich.",
      "Notruf: 112. Spanische Seenotrettung: +34 900 202 202 oder UKW-Kanal 16.",
    ],
  },
  faq: [
    { q: "Kann man im Sommer in Pals kitesurfen?", a: "Vom 1. Juni bis 30. September ist Kitesurfen in Pals laut dem städtischen Fremdenverkehrsamt eingeschränkt. Fragen Sie bei der Gemeinde (platges@pals.cat) nach Zone und Bedingungen in diesem Jahr." },
    { q: "Welcher Wind ist in Pals am besten?", a: "Auflandige und sideshore Winde: Gregal, Scirocco, Migjorn und der Tramontana, wenn er nicht auf Mistral dreht. Bei 10 bis 25 Knoten und wenig Böen sind die Bedingungen gut." },
    { q: "Welcher Wind ist in Pals gefährlich?", a: "Ablandiger Wind: Westwind, Mistral und teilweise der Garbí. Er treibt aufs Meer hinaus, und bei Flaute oder Materialbruch kommen Sie nicht zurück." },
    { q: "Wann weht in Pals am meisten Wind?", a: "Von Januar bis April gibt es mit dem Tramontana die meisten Tage mit fahrbarem Wind. Im Sommer weht vor allem nachmittags der Südwind." },
    { q: "Wo geht man im Sommer ins Wasser?", a: "Vom 1. Juni bis 30. September durch die mit Bojen markierten Korridore. Im Badebereich zu fahren ist nicht erlaubt." },
  ],
  faqTitle: "Häufige Fragen",
  sourceOne: "Quelle",
  sourcesTitle: "Quellen",
  sourceNames: {
    tourism: "Fremdenverkehrsamt Pals: Wassersport",
    council: "Gemeinde Pals: Strände (Katalanisch)",
    lifeguards: "Gemeinde Pals: Bilanz der Rettungsschwimmer 2026 (Katalanisch)",
    generalitat: "Regierung Kataloniens: Kriterien der Strandnutzungspläne (Katalanisch)",
    park: "Gesetz 15/2010 zum Naturpark Montgrí, Medes-Inseln und Baix Ter (Spanisch)",
  },
  reviewed: (d) => `Informationen geprüft am ${d}. Die Regeln können sich jede Saison ändern.`,
  homeLink: "Wind zum Kiten und Windsurfen",
};

const nl: NauticDict = {
  nav: "Kitesurfen & windsurfen",
  title: "Kitesurfen en windsurfen in Pals: wind, zones en regels",
  description:
    "Wind in knopen per uur voor kitesurfen, windsurfen en wingfoilen op het strand van Pals, welke wind gevaarlijk is, waar je het water in gaat en de zomerregels.",
  h1: "Kitesurfen en windsurfen in Pals",
  intro:
    "De windverwachting in knopen voor het strand van Pals, met een waarschuwing bij aflandige wind, en wat je moet weten over zones, seizoen en regels.",
  live: {
    title: "Wind om te varen",
    loading: "Windverwachting wordt geladen…",
    error: "De verwachting kon niet worden geladen. Probeer het later opnieuw.",
    now: "Nu",
    gust: "windstoten",
    waves: "golven",
    best: "Beste tijdvak",
    bestNone: "Geen vaarbare uren",
    hint: "Gemiddelde wind en windstoten in knopen, van 9 tot 20 uur. De pijl wijst waar de wind naartoe waait.",
    verdicts: ["Weinig wind", "Vaarbaar", "Hard", "Vlagerig", "Aflandig: gevaarlijk"],
    verdictTips: [
      "Minder dan 10 knopen: net genoeg voor wingen of windsurfen met een groot zeil.",
      "Tussen 10 en 25 knopen, zonder harde windstoten en zonder aflandige wind.",
      "Meer dan 25 knopen of windstoten boven 32: alleen voor experts.",
      "Windstoten veel harder dan de gemiddelde wind: pas op voor plotselinge vlagen.",
      "De wind duwt je de zee op. Als je materiaal breekt of de wind wegvalt, kom je niet terug op het strand.",
    ],
    rel: ["aanlandig, naar het strand", "schuin aanlandig", "sideshore, langs het strand", "schuin aflandig", "aflandig, de zee op"],
    season: "Van 1 juni tot 30 september is kitesurfen in Pals beperkt en ga je alleen via de met boeien gemarkeerde vaargeulen het water in en uit.",
  },
  climate: {
    title: "Wanneer waait het in Pals?",
    intro: (span) =>
      `Aandeel dagen met minstens 3 uur vaarbare wind tussen 10 en 19 uur, ${span}. Modellen onderschatten de wind aan de kust vaak: gebruik dit om maanden te vergelijken, niet als exact getal.`,
    cols: ["Maand", "≥ 12 knopen", "≥ 16 knopen", "Meest voorkomende wind"],
    summary: (best, summer) =>
      `De maanden met de meeste winddagen zijn ${best}. In de zomer overheerst 's middags de zuidenwind (${summer}); de rest van het jaar de tramontana.`,
  },
  where: {
    title: "Waar je vaart",
    paras: [
      "Het strand van Pals is 3,5 km lang en heeft twee delen: de Platja del Grau in het noorden en de Platja Gran in het zuiden. Volgens het toeristenbureau van Pals zijn beide geschikt voor watersport, maar vooral de Grau, waar de scholen en de zeilclub zitten.",
      "Het stuk voor de voormalige antennes van Radio Liberty is breed en open. In het noorden grenst het strand aan de monding van de Ter, in het natuurpark Montgrí, Medes-eilanden en Baix Ter: respecteer de duinen en afgesloten gebieden.",
    ],
  },
  rules: {
    title: "Seizoen en regels",
    items: [
      { t: "Kitesurfen, 1 juni tot 30 september", d: "Volgens het toeristenbureau van Pals is kitesurfen in deze periode, als het strand het drukst is, beperkt. Andere watersporten kunnen het hele jaar.", src: "tourism" },
      { t: "Strand met boeien, 1 juni tot 30 september", d: "In deze periode is de zwemzone afgebakend met boeien. Met een plank of zeil ga je alleen via de gemarkeerde vaargeulen het water in en uit; varen in de zwemzone is niet toegestaan.", src: "council" },
      { t: "Zwem niet in de vaargeul", d: "In de zomer van 2026 gaven de strandwachten 243 waarschuwingen voor planken, zeilen en kites in de zwemzone, en 98 aan zwemmers die in de vaargeul voor boten lagen.", src: "lifeguards" },
      { t: "Strandwacht, 15 juni tot 30 september", d: "Buiten deze periode is er geen toezicht op het strand: ga niet alleen het water op en vertel iemand wanneer je terug bent.", src: "council" },
    ],
    contact: "Voor de zone en voorwaarden van dit jaar kun je terecht bij de gemeente Pals: platges@pals.cat · +34 972 63 61 61.",
  },
  winds: {
    title: "Welke wind werkt in Pals",
    intro: "Het strand ligt op het oosten. Dezelfde wind kan daardoor perfect of gevaarlijk zijn, afhankelijk van waar hij vandaan komt:",
    rows: [
      "Sideshore, langs het strand. De meest voorkomende wind van winter tot voorjaar. Vaak vlagerig, en draait hij naar mistral, dan wordt hij aflandig.",
      "Schuin aanlandig: een van de beste om te varen.",
      "Aanlandig: veilig, want hij duwt naar het strand, maar hij geeft hakkelige zee en golven.",
      "Schuin aanlandig: goede omstandigheden.",
      "Sideshore: de wind van zomermiddagen, regelmatiger.",
      "Schuin aflandig: voorzichtig, hij drijft je weg van de kust.",
      "Aflandig: gevaarlijk. Vlagerig, en hij neemt je mee de zee op.",
      "Aflandig: gevaarlijk, net als de westenwind, en vaak hard.",
    ],
  },
  safety: {
    title: "Voordat je het water op gaat",
    items: [
      "Kijk naar de windstoten, niet alleen naar de gemiddelde wind.",
      "Ga niet het water op bij aflandige wind, ook al lijkt die op het strand zwak.",
      "Vaar niet alleen en vertel iemand wanneer je terug bent.",
      "Blijf ver van zwemmers en de zwemzone.",
      "Noodgevallen: 112. Spaanse kustwacht: +34 900 202 202 of marifoonkanaal 16.",
    ],
  },
  faq: [
    { q: "Kun je in de zomer kitesurfen in Pals?", a: "Van 1 juni tot 30 september is kitesurfen in Pals beperkt, volgens het gemeentelijke toeristenbureau. Vraag de gemeente (platges@pals.cat) naar de zone en voorwaarden van dit jaar." },
    { q: "Welke wind is het best in Pals?", a: "Aanlandige en sideshore wind: gregal, scirocco, migjorn en de tramontana als hij niet naar mistral draait. Bij 10 tot 25 knopen en weinig vlagen zijn de omstandigheden goed." },
    { q: "Welke wind is gevaarlijk in Pals?", a: "Aflandige wind: westenwind, mistral en deels de garbí. Hij duwt je de zee op, en valt de wind weg of breekt je materiaal, dan kom je niet terug." },
    { q: "Wanneer waait het het meest in Pals?", a: "Van januari tot april zijn er met de tramontana de meeste dagen met vaarbare wind. In de zomer waait vooral 's middags de zuidenwind." },
    { q: "Waar ga je in de zomer het water in?", a: "Van 1 juni tot 30 september via de met boeien gemarkeerde vaargeulen. Varen in de zwemzone is niet toegestaan." },
  ],
  faqTitle: "Veelgestelde vragen",
  sourceOne: "Bron",
  sourcesTitle: "Bronnen",
  sourceNames: {
    tourism: "Toeristenbureau Pals: watersport",
    council: "Gemeente Pals: stranden (Catalaans)",
    lifeguards: "Gemeente Pals: balans strandwacht 2026 (Catalaans)",
    generalitat: "Regering van Catalonië: criteria strandgebruiksplannen (Catalaans)",
    park: "Wet 15/2010 over natuurpark Montgrí, Medes-eilanden en Baix Ter (Spaans)",
  },
  reviewed: (d) => `Informatie gecontroleerd op ${d}. De regels kunnen elk seizoen veranderen.`,
  homeLink: "Wind voor kite en windsurf",
};

export const NAUTIC: Record<Lang, NauticDict> = { es, ca, en, fr, de, nl };
