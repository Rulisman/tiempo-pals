import type { Lang } from "./i18n";

/* Textos nuevos de la página «Acerca de»: qué hay en la web, cómo se calculan la bandera y el veredicto
   de kite y windsurf, de dónde salen las medias por meses y de quién es la foto. */

type Extra = {
  whatTitle: string;
  what: { home: string; sea: string; kite: string; guide: string };
  sections: { h: string; p: string[] }[];
  units: string;
  updated: (d: string) => string;
};

export const ABOUT_UPDATED = "2026-12-28";

const es: Extra = {
  whatTitle: "Qué encontrarás en MeteoPals",
  what: {
    home: "Veredicto del día para ir a la playa, viento, olas, agua, previsión por horas y a 16 días e histórico de 5 años.",
    sea: "Temperatura del agua hoy, los próximos días y la media de cada mes.",
    kite: "Viento en nudos hora a hora, aviso de viento de tierra, zonas, temporada y normas.",
    guide: "Qué tiempo hace en Pals cada mes del año y cuál es la mejor época para ir.",
  },
  sections: [
    { h: "La bandera orientativa", p: ["De junio a septiembre, la portada muestra una bandera calculada con las olas y el viento previstos para hoy:", "• Roja: olas de 1,5 m o más, o rachas de 60 km/h o más.", "• Amarilla: olas de 0,8 m o más, viento de 25 km/h o más, o rachas de 45 km/h o más.", "• Verde: el resto de días.", "No es la bandera oficial. La que manda es la que ponen los socorristas en la playa."] },
    { h: "Kitesurf y windsurf: cómo se valora cada hora", p: ["La playa de Pals mira al este, así que se compara la dirección del viento con la orilla:", "• De tierra: si el viento llega desde tierra con 8 nudos o más, la hora sale como peligrosa, porque empuja mar adentro.", "• Poco viento: menos de 10 nudos.", "• Racheado: rachas 12 nudos por encima del viento medio, o casi el doble.", "• Fuerte: más de 25 nudos, o rachas de más de 32.", "• Navegable: el resto, entre 10 y 25 nudos.", "Las normas de la playa salen de la oficina de turismo y del Ayuntamiento de Pals, con su enlace en la página."] },
    { h: "Medias por meses", p: ["La temperatura media del agua de cada mes se calcula con los datos diarios de 2023 a 2026, que es desde cuando hay datos marinos de Open-Meteo para Pals. Los días de viento por mes, con los datos hora a hora de 2021 a 2026. Los modelos tienden a quedarse cortos con el viento de costa, así que esas cifras sirven sobre todo para comparar meses."] },
    { h: "La foto", p: ["La foto aérea de la Platja de Pals con las Illes Medes al fondo se usa con permiso."] },
  ],
  units: "Puedes ver el viento en km/h, en nudos o en la escala Beaufort. En el móvil, el selector está en el menú (☰); en pantallas grandes, arriba. La web recuerda tu elección en este dispositivo. En la página de kitesurf y windsurf el viento va siempre en nudos.",
  updated: (d) => `Página actualizada el ${d}.`,
};

const ca: Extra = {
  whatTitle: "Què hi trobaràs, a MeteoPals",
  what: {
    home: "Veredicte del dia per anar a la platja, vent, onades, aigua, previsió per hores i a 16 dies i històric de 5 anys.",
    sea: "Temperatura de l'aigua avui, els pròxims dies i la mitjana de cada mes.",
    kite: "Vent en nusos hora a hora, avís de vent de terra, zones, temporada i normes.",
    guide: "Quin temps fa a Pals cada mes de l'any i quina és la millor època per anar-hi.",
  },
  sections: [
    { h: "La bandera orientativa", p: ["De juny a setembre, la portada mostra una bandera calculada amb les onades i el vent previstos per avui:", "• Vermella: onades d'1,5 m o més, o ràfegues de 60 km/h o més.", "• Groga: onades de 0,8 m o més, vent de 25 km/h o més, o ràfegues de 45 km/h o més.", "• Verda: la resta de dies.", "No és la bandera oficial. La que mana és la que posen els socorristes a la platja."] },
    { h: "Kitesurf i windsurf: com es valora cada hora", p: ["La platja de Pals mira a l'est, així que es compara la direcció del vent amb la vora:", "• De terra: si el vent arriba des de terra amb 8 nusos o més, l'hora surt com a perillosa, perquè empeny mar endins.", "• Poc vent: menys de 10 nusos.", "• Ratxat: ràfegues 12 nusos per sobre del vent mitjà, o gairebé el doble.", "• Fort: més de 25 nusos, o ràfegues de més de 32.", "• Navegable: la resta, entre 10 i 25 nusos.", "Les normes de la platja surten de l'oficina de turisme i de l'Ajuntament de Pals, amb el seu enllaç a la pàgina."] },
    { h: "Mitjanes per mesos", p: ["La temperatura mitjana de l'aigua de cada mes es calcula amb les dades diàries del 2023 al 2026, que és des de quan hi ha dades marines d'Open-Meteo per a Pals. Els dies de vent per mes, amb les dades hora a hora del 2021 al 2026. Els models tendeixen a quedar-se curts amb el vent de costa, així que aquestes xifres serveixen sobretot per comparar mesos."] },
    { h: "La foto", p: ["La foto aèria de la Platja de Pals amb les Illes Medes al fons s'utilitza amb permís."] },
  ],
  units: "Pots veure el vent en km/h, en nusos o en l'escala Beaufort. Al mòbil, el selector és al menú (☰); en pantalles grans, a dalt. El web recorda la teva elecció en aquest dispositiu. A la pàgina de kitesurf i windsurf el vent va sempre en nusos.",
  updated: (d) => `Pàgina actualitzada el ${d}.`,
};

const en: Extra = {
  whatTitle: "What you'll find on MeteoPals",
  what: {
    home: "Today's beach verdict, wind, waves, water, hourly and 16-day forecast and 5 years of history.",
    sea: "Sea temperature today, over the next few days and the average for each month.",
    kite: "Hourly wind in knots, offshore-wind warning, zones, season and rules.",
    guide: "What the weather is like in Pals in every month of the year, and the best time to go.",
  },
  sections: [
    { h: "The indicative flag", p: ["From June to September, the home page shows a flag based on today's forecast waves and wind:", "• Red: waves of 1.5 m or more, or gusts of 60 km/h or more.", "• Yellow: waves of 0.8 m or more, wind of 25 km/h or more, or gusts of 45 km/h or more.", "• Green: all other days.", "It is not the official flag. The one that counts is the flag the lifeguards fly on the beach."] },
    { h: "Kitesurfing and windsurfing: how each hour is rated", p: ["Pals beach faces east, so the wind direction is compared with the shoreline:", "• Offshore: if the wind blows from the land at 8 knots or more, the hour is marked dangerous, because it pushes you out to sea.", "• Light: under 10 knots.", "• Gusty: gusts 12 knots above the average wind, or nearly double it.", "• Strong: over 25 knots, or gusts above 32.", "• Rideable: everything else, between 10 and 25 knots.", "The beach rules come from the Pals tourist office and town council, linked on the page."] },
    { h: "Monthly averages", p: ["Each month's average sea temperature is based on daily data from 2023 to 2026, which is when Open-Meteo's marine data for Pals begins. Windy days per month use hourly data from 2021 to 2026. Models tend to underestimate coastal wind, so those figures are mainly useful for comparing months."] },
    { h: "The photo", p: ["The aerial photo of Pals beach with the Medes Islands in the background is used with permission."] },
  ],
  units: "You can show the wind in km/h, knots or on the Beaufort scale. On a phone, the selector is in the menu (☰); on larger screens, at the top. The site remembers your choice on this device. On the kitesurf and windsurf page, wind is always in knots.",
  updated: (d) => `Page updated on ${d}.`,
};

const fr: Extra = {
  whatTitle: "Ce que vous trouverez sur MeteoPals",
  what: {
    home: "Le verdict plage du jour, le vent, les vagues, l'eau, les prévisions heure par heure et à 16 jours et 5 ans d'historique.",
    sea: "La température de l'eau aujourd'hui, les prochains jours et la moyenne de chaque mois.",
    kite: "Le vent en nœuds heure par heure, l'alerte vent de terre, les zones, la saison et les règles.",
    guide: "La météo à Pals mois par mois, toute l'année, et la meilleure période pour y aller.",
  },
  sections: [
    { h: "Le drapeau indicatif", p: ["De juin à septembre, la page d'accueil affiche un drapeau calculé à partir des vagues et du vent prévus pour aujourd'hui :", "• Rouge : vagues de 1,5 m ou plus, ou rafales de 60 km/h ou plus.", "• Jaune : vagues de 0,8 m ou plus, vent de 25 km/h ou plus, ou rafales de 45 km/h ou plus.", "• Vert : tous les autres jours.", "Ce n'est pas le drapeau officiel. Celui qui compte est celui que hissent les sauveteurs sur la plage."] },
    { h: "Kitesurf et windsurf : comment chaque heure est évaluée", p: ["La plage de Pals est orientée à l'est : on compare donc la direction du vent avec le rivage.", "• De terre : si le vent vient de la terre à 8 nœuds ou plus, l'heure est signalée comme dangereuse, car il pousse vers le large.", "• Peu de vent : moins de 10 nœuds.", "• Rafaleux : rafales supérieures de 12 nœuds au vent moyen, ou presque le double.", "• Fort : plus de 25 nœuds, ou rafales au-delà de 32.", "• Navigable : le reste, entre 10 et 25 nœuds.", "Les règles de la plage proviennent de l'office de tourisme et de la mairie de Pals, avec leur lien sur la page."] },
    { h: "Moyennes mensuelles", p: ["La température moyenne de l'eau de chaque mois est calculée à partir des données quotidiennes de 2023 à 2026, date à laquelle commencent les données marines d'Open-Meteo pour Pals. Les jours de vent par mois utilisent les données horaires de 2021 à 2026. Les modèles sous-estiment souvent le vent sur la côte : ces chiffres servent surtout à comparer les mois."] },
    { h: "La photo", p: ["La photo aérienne de la plage de Pals avec les îles Medes en arrière-plan est utilisée avec autorisation."] },
  ],
  units: "Vous pouvez afficher le vent en km/h, en nœuds ou sur l'échelle de Beaufort. Sur mobile, le sélecteur se trouve dans le menu (☰) ; sur grand écran, en haut. Le site mémorise votre choix sur cet appareil. Sur la page kitesurf et windsurf, le vent est toujours en nœuds.",
  updated: (d) => `Page mise à jour le ${d}.`,
};

const de: Extra = {
  whatTitle: "Was Sie auf MeteoPals finden",
  what: {
    home: "Das Strandurteil für heute, Wind, Wellen, Wasser, stündliche und 16-Tage-Vorhersage und 5 Jahre Rückblick.",
    sea: "Die Wassertemperatur heute, in den nächsten Tagen und im Mittel jedes Monats.",
    kite: "Wind in Knoten Stunde für Stunde, Warnung bei ablandigem Wind, Zonen, Saison und Regeln.",
    guide: "Wie das Wetter in Pals in jedem Monat des Jahres ist und wann die beste Reisezeit ist.",
  },
  sections: [
    { h: "Die Orientierungsflagge", p: ["Von Juni bis September zeigt die Startseite eine Flagge, berechnet aus den für heute vorhergesagten Wellen und dem Wind:", "• Rot: Wellen ab 1,5 m oder Böen ab 60 km/h.", "• Gelb: Wellen ab 0,8 m, Wind ab 25 km/h oder Böen ab 45 km/h.", "• Grün: alle anderen Tage.", "Das ist nicht die offizielle Flagge. Es gilt die Flagge, die die Rettungsschwimmer am Strand hissen."] },
    { h: "Kitesurfen und Windsurfen: so wird jede Stunde bewertet", p: ["Der Strand von Pals ist nach Osten ausgerichtet, deshalb wird die Windrichtung mit der Uferlinie verglichen:", "• Ablandig: Weht der Wind mit 8 Knoten oder mehr vom Land, gilt die Stunde als gefährlich, weil er aufs Meer hinaustreibt.", "• Wenig Wind: unter 10 Knoten.", "• Böig: Böen 12 Knoten über dem Mittelwind oder fast doppelt so stark.", "• Stark: über 25 Knoten oder Böen über 32.", "• Fahrbar: alles andere, zwischen 10 und 25 Knoten.", "Die Strandregeln stammen vom Fremdenverkehrsamt und von der Gemeinde Pals und sind auf der Seite verlinkt."] },
    { h: "Monatsmittel", p: ["Die mittlere Wassertemperatur jedes Monats beruht auf Tageswerten von 2023 bis 2026, denn erst seitdem gibt es Meeresdaten von Open-Meteo für Pals. Die Windtage pro Monat beruhen auf Stundenwerten von 2021 bis 2026. Modelle unterschätzen den Wind an der Küste oft, daher eignen sich diese Zahlen vor allem zum Vergleich der Monate."] },
    { h: "Das Foto", p: ["Das Luftbild vom Strand von Pals mit den Medes-Inseln im Hintergrund wird mit Erlaubnis verwendet."] },
  ],
  units: "Sie können den Wind in km/h, Knoten oder auf der Beaufort-Skala anzeigen. Auf dem Handy finden Sie die Auswahl im Menü (☰), auf großen Bildschirmen oben. Die Seite merkt sich Ihre Wahl auf diesem Gerät. Auf der Seite für Kite- und Windsurfer wird der Wind immer in Knoten angegeben.",
  updated: (d) => `Seite aktualisiert am ${d}.`,
};

const nl: Extra = {
  whatTitle: "Wat je vindt op MeteoPals",
  what: {
    home: "Het strandoordeel van vandaag, wind, golven, water, verwachting per uur en voor 16 dagen en 5 jaar historie.",
    sea: "De watertemperatuur vandaag, de komende dagen en het gemiddelde per maand.",
    kite: "Wind in knopen per uur, waarschuwing bij aflandige wind, zones, seizoen en regels.",
    guide: "Hoe het weer in Pals is in elke maand van het jaar, en wanneer je het best kunt gaan.",
  },
  sections: [
    { h: "De indicatieve vlag", p: ["Van juni tot september toont de startpagina een vlag, berekend uit de verwachte golven en wind van vandaag:", "• Rood: golven van 1,5 m of meer, of windstoten van 60 km/u of meer.", "• Geel: golven van 0,8 m of meer, wind van 25 km/u of meer, of windstoten van 45 km/u of meer.", "• Groen: alle andere dagen.", "Het is niet de officiële vlag. Wat telt is de vlag die de strandwacht op het strand hijst."] },
    { h: "Kitesurfen en windsurfen: zo wordt elk uur beoordeeld", p: ["Het strand van Pals ligt op het oosten, dus de windrichting wordt vergeleken met de kustlijn:", "• Aflandig: waait de wind met 8 knopen of meer van het land, dan geldt het uur als gevaarlijk, omdat hij je de zee op duwt.", "• Weinig wind: minder dan 10 knopen.", "• Vlagerig: windstoten 12 knopen boven de gemiddelde wind, of bijna het dubbele.", "• Hard: meer dan 25 knopen, of windstoten boven 32.", "• Vaarbaar: de rest, tussen 10 en 25 knopen.", "De strandregels komen van het toeristenbureau en de gemeente Pals, met hun link op de pagina."] },
    { h: "Maandgemiddelden", p: ["De gemiddelde watertemperatuur per maand is berekend met dagwaarden van 2023 tot 2026, want pas sindsdien heeft Open-Meteo zeedata voor Pals. De winddagen per maand gebruiken uurwaarden van 2021 tot 2026. Modellen onderschatten de wind aan de kust vaak, dus die cijfers zijn vooral nuttig om maanden te vergelijken."] },
    { h: "De foto", p: ["De luchtfoto van het strand van Pals met de Medes-eilanden op de achtergrond wordt met toestemming gebruikt."] },
  ],
  units: "Je kunt de wind tonen in km/u, knopen of op de schaal van Beaufort. Op je telefoon zit de keuze in het menu (☰), op grote schermen bovenaan. De site onthoudt je keuze op dit apparaat. Op de pagina voor kite- en windsurfers staat de wind altijd in knopen.",
  updated: (d) => `Pagina bijgewerkt op ${d}.`,
};

export const ABOUT_EXTRA: Record<Lang, Extra> = { es, ca, en, fr, de, nl };
