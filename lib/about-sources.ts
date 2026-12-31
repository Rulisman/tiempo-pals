import type { Lang } from "./i18n";
import { LINKS } from "./official";

/* «Acerca de»: datos oficiales que usa la web y lista de fuentes con su enlace */

type Src = { key: string; href: string };
export const ABOUT_SOURCES: Src[] = [
  { key: "openmeteo", href: "https://open-meteo.com/" },
  { key: "models", href: "https://open-meteo.com/en/docs" },
  { key: "radar", href: "https://www.rainviewer.com/" },
  { key: "aemet", href: LINKS.aemet },
  { key: "meteoalarm", href: LINKS.meteoalarm },
  { key: "status", href: LINKS.statusData },
  { key: "services", href: LINKS.servicesData },
  { key: "aca", href: LINKS.waterQuality },
  { key: "nayade", href: LINKS.nayade },
  { key: "council", href: "https://www.pals.cat/ca/arees/platges/" },
  { key: "tourism", href: "https://www.visitpals.com/" },
];

type T = {
  official: { h: string; p: string[] };
  flagNote: string;
  sourcesTitle: string;
  sourcesIntro: string;
  names: Record<string, string>;
};

const es: T = {
  official: {
    h: "Datos oficiales",
    p: [
      "Además de la previsión, MeteoPals muestra información de organismos oficiales:",
      "• Avisos de AEMET: cuando hay un aviso amarillo, naranja o rojo para el Empordà (costa o interior), sale arriba en la portada y en la página de kitesurf. Se lee de Meteoalarm, el servicio europeo donde AEMET publica sus avisos, y se renueva cada 15 minutos. El detalle del aviso lo da AEMET en castellano.",
      "• Bandera oficial: en temporada de baño se muestra el último parte de los socorristas de la Platja Gran y la Platja del Grau (bandera, motivo, estado del mar, transparencia del agua y medusas), publicado por la Generalitat de Catalunya. Solo aparece si el parte es de hoy o de ayer, y se renueva cada 30 minutos.",
      "• Servicios de las playas: socorristas, lavabos, duchas, accesos adaptados, aparcamiento y demás, según los datos abiertos de la Generalitat para la temporada 2026.",
      "• Calidad del agua de baño: la analizan en temporada la Agència Catalana de l'Aigua y el Ministerio de Sanidad (Náyade). MeteoPals no la copia: enlaza a sus resultados oficiales.",
      "• Los avisos y el veredicto: un aviso naranja o rojo que coincida con las horas de playa (10–19 h) baja el veredicto a «Mejor otro día»; uno amarillo añade una línea de precaución. Los avisos costeros cubren todo el Empordà, hasta 20 millas mar adentro, así que en la playa de Pals puede haber calma aunque haya aviso: por eso el aviso muestra también lo previsto en Pals en esas horas.",
    ],
  },
  flagNote: "Cuando hay parte oficial de los socorristas, la portada muestra la bandera oficial en lugar de esta.",
  sourcesTitle: "Fuentes",
  sourcesIntro: "Todas las fuentes que usa MeteoPals, con su enlace:",
  names: {
    openmeteo: "Open-Meteo: previsión, mar, olas e histórico (CC BY 4.0)",
    radar: "RainViewer: radar de lluvia (mapa: © OpenStreetMap y CARTO)",
    models: "Modelos comparados en la página de kite: ICON (DWD), AROME/ARPEGE (Météo-France), IFS y AIFS (ECMWF) y GFS (NOAA), a través de Open-Meteo",
    aemet: "AEMET: avisos meteorológicos",
    meteoalarm: "Meteoalarm: avisos de AEMET en formato abierto",
    status: "Generalitat de Catalunya: estado de las playas (datos abiertos)",
    services: "Generalitat de Catalunya: servicios de las playas (datos abiertos)",
    aca: "Agència Catalana de l'Aigua: calidad del agua de baño",
    nayade: "Náyade, Ministerio de Sanidad: calidad del agua de baño",
    council: "Ayuntamiento de Pals: playas",
    tourism: "Oficina de turismo de Pals: deportes náuticos",
  },
};

const ca: T = {
  official: {
    h: "Dades oficials",
    p: [
      "A més de la previsió, MeteoPals mostra informació d'organismes oficials:",
      "• Avisos de l'AEMET: quan hi ha un avís groc, taronja o vermell per a l'Empordà (costa o interior), surt a dalt de la portada i a la pàgina de kitesurf. Es llegeix de Meteoalarm, el servei europeu on l'AEMET publica els avisos, i es renova cada 15 minuts. El detall de l'avís l'AEMET el dona en castellà.",
      "• Bandera oficial: en temporada de bany es mostra l'últim part dels socorristes de la Platja Gran i la Platja del Grau (bandera, motiu, estat de la mar, transparència de l'aigua i meduses), publicat per la Generalitat de Catalunya. Només surt si el part és d'avui o d'ahir, i es renova cada 30 minuts.",
      "• Serveis de les platges: socorristes, lavabos, dutxes, accessos adaptats, aparcament i altres, segons les dades obertes de la Generalitat per a la temporada 2026.",
      "• Qualitat de l'aigua de bany: l'analitzen en temporada l'Agència Catalana de l'Aigua i el Ministeri de Sanitat (Náyade). MeteoPals no la copia: enllaça als seus resultats oficials.",
      "• Els avisos i el veredicte: un avís taronja o vermell que coincideixi amb les hores de platja (10–19 h) baixa el veredicte a «Millor un altre dia»; un de groc hi afegeix una línia de precaució. Els avisos costaners cobreixen tot l'Empordà, fins a 20 milles mar endins, així que a la platja de Pals hi pot haver calma encara que hi hagi avís: per això l'avís mostra també el que es preveu a Pals en aquestes hores.",
    ],
  },
  flagNote: "Quan hi ha part oficial dels socorristes, la portada mostra la bandera oficial en lloc d'aquesta.",
  sourcesTitle: "Fonts",
  sourcesIntro: "Totes les fonts que fa servir MeteoPals, amb el seu enllaç:",
  names: {
    openmeteo: "Open-Meteo: previsió, mar, onades i històric (CC BY 4.0)",
    radar: "RainViewer: radar de pluja (mapa: © OpenStreetMap i CARTO)",
    models: "Models comparats a la pàgina de kite: ICON (DWD), AROME/ARPEGE (Météo-France), IFS i AIFS (ECMWF) i GFS (NOAA), a través d'Open-Meteo",
    aemet: "AEMET: avisos meteorològics",
    meteoalarm: "Meteoalarm: avisos de l'AEMET en format obert",
    status: "Generalitat de Catalunya: estat de les platges (dades obertes)",
    services: "Generalitat de Catalunya: serveis de les platges (dades obertes)",
    aca: "Agència Catalana de l'Aigua: qualitat de l'aigua de bany",
    nayade: "Náyade, Ministeri de Sanitat: qualitat de l'aigua de bany",
    council: "Ajuntament de Pals: platges",
    tourism: "Oficina de turisme de Pals: esports nàutics",
  },
};

const en: T = {
  official: {
    h: "Official data",
    p: [
      "Besides the forecast, MeteoPals shows information from official bodies:",
      "• AEMET warnings: when there is a yellow, orange or red warning for the Empordà (coast or inland), it appears at the top of the home page and on the kitesurf page. It is read from Meteoalarm, the European service where AEMET (the Spanish Met Office) publishes its warnings, and refreshed every 15 minutes. AEMET gives the warning details in Spanish.",
      "• Official flag: during the bathing season the home page shows the latest lifeguards' report for Platja Gran and Platja del Grau (flag, reason, sea state, water clarity and jellyfish), published by the Government of Catalonia. It only appears if the report is from today or yesterday, and is refreshed every 30 minutes.",
      "• Beach facilities: lifeguards, toilets, showers, accessible access, parking and more, from the Government of Catalonia's open data for the 2026 season.",
      "• Bathing water quality: tested during the season by the Catalan Water Agency and the Spanish Ministry of Health (Náyade). MeteoPals does not copy it: it links to their official results.",
      "• Warnings and the verdict: an orange or red warning that overlaps beach hours (10 am–7 pm) lowers the verdict to the worst level; a yellow one adds a caution line. Coastal warnings cover the whole Empordà up to 20 nautical miles offshore, so Pals beach can be calm even when there is a warning: that is why the warning also shows the forecast for Pals during those hours.",
    ],
  },
  flagNote: "When there is an official lifeguards' report, the home page shows the official flag instead of this one.",
  sourcesTitle: "Sources",
  sourcesIntro: "Every source MeteoPals uses, with its link:",
  names: {
    openmeteo: "Open-Meteo: forecast, sea, waves and history (CC BY 4.0)",
    radar: "RainViewer: rain radar (map: © OpenStreetMap and CARTO)",
    models: "Models compared on the kite page: ICON (DWD), AROME/ARPEGE (Météo-France), IFS and AIFS (ECMWF) and GFS (NOAA), via Open-Meteo",
    aemet: "AEMET (Spanish Met Office): weather warnings",
    meteoalarm: "Meteoalarm: AEMET warnings in an open format",
    status: "Government of Catalonia: beach status (open data)",
    services: "Government of Catalonia: beach facilities (open data)",
    aca: "Catalan Water Agency: bathing water quality",
    nayade: "Náyade, Spanish Ministry of Health: bathing water quality",
    council: "Pals Town Council: beaches",
    tourism: "Pals tourist office: water sports",
  },
};

const fr: T = {
  official: {
    h: "Données officielles",
    p: [
      "En plus des prévisions, MeteoPals affiche des informations d'organismes officiels :",
      "• Vigilances de l'AEMET : quand une vigilance jaune, orange ou rouge est en cours pour l'Empordà (côte ou intérieur), elle s'affiche en haut de l'accueil et sur la page kitesurf. Elle provient de Meteoalarm, le service européen où l'AEMET (la météo espagnole) publie ses vigilances, et est mise à jour toutes les 15 minutes. L'AEMET donne le détail en espagnol.",
      "• Drapeau officiel : en saison de baignade, l'accueil affiche le dernier rapport des sauveteurs de la Platja Gran et de la Platja del Grau (drapeau, motif, état de la mer, transparence de l'eau et méduses), publié par la Generalitat de Catalogne. Il n'apparaît que si le rapport date d'aujourd'hui ou d'hier, et est mis à jour toutes les 30 minutes.",
      "• Services des plages : sauveteurs, toilettes, douches, accès adaptés, parking et autres, selon les données ouvertes de la Generalitat pour la saison 2026.",
      "• Qualité de l'eau de baignade : analysée en saison par l'Agence catalane de l'eau et le ministère espagnol de la Santé (Náyade). MeteoPals ne la recopie pas : il renvoie à leurs résultats officiels.",
      "• Les vigilances et le verdict : une vigilance orange ou rouge qui tombe pendant les heures de plage (10 h–19 h) abaisse le verdict au niveau le plus bas ; une jaune ajoute une ligne de prudence. Les vigilances côtières couvrent tout l'Empordà jusqu'à 20 milles au large : la plage de Pals peut donc être calme malgré une vigilance. C'est pourquoi la vigilance affiche aussi la prévision pour Pals à ces heures.",
    ],
  },
  flagNote: "Quand il existe un rapport officiel des sauveteurs, l'accueil affiche le drapeau officiel à la place de celui-ci.",
  sourcesTitle: "Sources",
  sourcesIntro: "Toutes les sources utilisées par MeteoPals, avec leur lien :",
  names: {
    openmeteo: "Open-Meteo : prévisions, mer, vagues et historique (CC BY 4.0)",
    radar: "RainViewer : radar de pluie (carte : © OpenStreetMap et CARTO)",
    models: "Modèles comparés sur la page kite : ICON (DWD), AROME/ARPEGE (Météo-France), IFS et AIFS (ECMWF) et GFS (NOAA), via Open-Meteo",
    aemet: "AEMET (météo espagnole) : vigilances météo",
    meteoalarm: "Meteoalarm : vigilances de l'AEMET en format ouvert",
    status: "Generalitat de Catalogne : état des plages (données ouvertes)",
    services: "Generalitat de Catalogne : services des plages (données ouvertes)",
    aca: "Agence catalane de l'eau : qualité de l'eau de baignade",
    nayade: "Náyade, ministère espagnol de la Santé : qualité de l'eau de baignade",
    council: "Mairie de Pals : plages",
    tourism: "Office de tourisme de Pals : sports nautiques",
  },
};

const de: T = {
  official: {
    h: "Offizielle Daten",
    p: [
      "Neben der Vorhersage zeigt MeteoPals Informationen offizieller Stellen:",
      "• Warnungen der AEMET: Gibt es eine gelbe, orange oder rote Warnung für das Empordà (Küste oder Hinterland), erscheint sie oben auf der Startseite und auf der Kitesurf-Seite. Sie stammt von Meteoalarm, dem europäischen Dienst, auf dem die AEMET (der spanische Wetterdienst) ihre Warnungen veröffentlicht, und wird alle 15 Minuten aktualisiert. Die Details gibt die AEMET auf Spanisch an.",
      "• Offizielle Flagge: In der Badesaison zeigt die Startseite den letzten Bericht der Rettungsschwimmer für die Platja Gran und die Platja del Grau (Flagge, Grund, Seegang, Sichttiefe des Wassers und Quallen), veröffentlicht von der Regierung Kataloniens. Er erscheint nur, wenn er von heute oder gestern ist, und wird alle 30 Minuten aktualisiert.",
      "• Einrichtungen der Strände: Rettungsschwimmer, Toiletten, Duschen, barrierefreie Zugänge, Parkplätze und mehr, laut den offenen Daten der Regierung Kataloniens für die Saison 2026.",
      "• Badewasserqualität: wird in der Saison von der Katalanischen Wasserbehörde und dem spanischen Gesundheitsministerium (Náyade) untersucht. MeteoPals übernimmt sie nicht, sondern verlinkt auf die offiziellen Ergebnisse.",
      "• Warnungen und Urteil: Eine orange oder rote Warnung während der Strandstunden (10–19 Uhr) setzt das Urteil auf die schlechteste Stufe; eine gelbe fügt einen Hinweis hinzu. Küstenwarnungen gelten für das gesamte Empordà bis 20 Seemeilen vor der Küste. Am Strand von Pals kann es trotz Warnung ruhig sein, deshalb zeigt die Warnung auch die Vorhersage für Pals in diesen Stunden.",
    ],
  },
  flagNote: "Gibt es einen offiziellen Bericht der Rettungsschwimmer, zeigt die Startseite stattdessen die offizielle Flagge.",
  sourcesTitle: "Quellen",
  sourcesIntro: "Alle Quellen, die MeteoPals nutzt, mit Link:",
  names: {
    openmeteo: "Open-Meteo: Vorhersage, Meer, Wellen und Archiv (CC BY 4.0)",
    radar: "RainViewer: Regenradar (Karte: © OpenStreetMap und CARTO)",
    models: "Auf der Kite-Seite verglichene Modelle: ICON (DWD), AROME/ARPEGE (Météo-France), IFS und AIFS (ECMWF) und GFS (NOAA), über Open-Meteo",
    aemet: "AEMET (spanischer Wetterdienst): Wetterwarnungen",
    meteoalarm: "Meteoalarm: AEMET-Warnungen in offenem Format",
    status: "Regierung Kataloniens: Zustand der Strände (offene Daten)",
    services: "Regierung Kataloniens: Einrichtungen der Strände (offene Daten)",
    aca: "Katalanische Wasserbehörde: Badewasserqualität",
    nayade: "Náyade, spanisches Gesundheitsministerium: Badewasserqualität",
    council: "Gemeinde Pals: Strände",
    tourism: "Tourismusbüro Pals: Wassersport",
  },
};

const nl: T = {
  official: {
    h: "Officiële gegevens",
    p: [
      "Naast de verwachting toont MeteoPals informatie van officiële instanties:",
      "• Waarschuwingen van AEMET: bij code geel, oranje of rood voor de Empordà (kust of binnenland) staat de waarschuwing bovenaan de startpagina en op de kitesurfpagina. Ze komt van Meteoalarm, de Europese dienst waar AEMET (de Spaanse weerdienst) zijn waarschuwingen publiceert, en wordt elke 15 minuten ververst. AEMET geeft de details in het Spaans.",
      "• Officiële vlag: in het badseizoen toont de startpagina het laatste rapport van de strandwacht voor Platja Gran en Platja del Grau (vlag, reden, zeegang, helderheid van het water en kwallen), gepubliceerd door de regering van Catalonië. Het verschijnt alleen als het rapport van vandaag of gisteren is, en wordt elke 30 minuten ververst.",
      "• Voorzieningen van de stranden: strandwacht, toiletten, douches, toegankelijke ingangen, parkeren en meer, volgens de open data van de regering van Catalonië voor het seizoen 2026.",
      "• Kwaliteit van het zwemwater: in het seizoen onderzocht door het Catalaanse Waterbureau en het Spaanse ministerie van Volksgezondheid (Náyade). MeteoPals neemt die niet over, maar linkt naar de officiële resultaten.",
      "• Waarschuwingen en oordeel: een oranje of rode waarschuwing tijdens de strandtijden (10–19 uur) zet het oordeel op het laagste niveau; een gele voegt een waarschuwingsregel toe. Kustwaarschuwingen gelden voor de hele Empordà tot 20 zeemijl uit de kust, dus op het strand van Pals kan het rustig zijn ondanks een waarschuwing. Daarom toont de waarschuwing ook de verwachting voor Pals in die uren.",
    ],
  },
  flagNote: "Als er een officieel rapport van de strandwacht is, toont de startpagina in plaats hiervan de officiële vlag.",
  sourcesTitle: "Bronnen",
  sourcesIntro: "Alle bronnen die MeteoPals gebruikt, met link:",
  names: {
    openmeteo: "Open-Meteo: verwachting, zee, golven en archief (CC BY 4.0)",
    radar: "RainViewer: buienradar (kaart: © OpenStreetMap en CARTO)",
    models: "Op de kitepagina vergeleken modellen: ICON (DWD), AROME/ARPEGE (Météo-France), IFS en AIFS (ECMWF) en GFS (NOAA), via Open-Meteo",
    aemet: "AEMET (Spaanse weerdienst): weerwaarschuwingen",
    meteoalarm: "Meteoalarm: AEMET-waarschuwingen in open formaat",
    status: "Regering van Catalonië: toestand van de stranden (open data)",
    services: "Regering van Catalonië: voorzieningen van de stranden (open data)",
    aca: "Catalaans Waterbureau: kwaliteit van het zwemwater",
    nayade: "Náyade, Spaans ministerie van Volksgezondheid: kwaliteit van het zwemwater",
    council: "Gemeente Pals: stranden",
    tourism: "Toeristenbureau Pals: watersport",
  },
};

export const ABOUT_OFFICIAL: Record<Lang, T> = { es, ca, en, fr, de, nl };
