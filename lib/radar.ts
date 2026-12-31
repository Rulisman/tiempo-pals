import type { Lang } from "./i18n";

/* Página del radar de lluvia (RainViewer) */
export const RADAR_PATH = "/radar";

type T = {
  nav: string;
  homeTitle: string;
  homeSub: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  loading: string;
  error: string;
  play: string;
  pause: string;
  prev: string;
  next: string;
  latest: string;
  ago: (min: number) => string;
  now: string;
  pals: string;
  legend: string;
  levels: [string, string, string, string];
  howTitle: string;
  how: string[];
  faqTitle: string;
  faq: { q: string; a: string }[];
  source: string;
};

export const RADAR: Record<Lang, T> = {
  es: {
    nav: "Radar de lluvia",
    homeTitle: "Radar de lluvia en directo",
    homeSub: "Mira si se acerca la lluvia a Pals: últimas 2 horas",
    title: "Radar de lluvia en Pals y la Costa Brava, en directo",
    description: "Radar de lluvia en directo sobre Pals, el Empordà y la Costa Brava: mira cómo se ha movido la lluvia en las últimas 2 horas y si se acerca a la playa.",
    h1: "Radar de lluvia en Pals",
    intro: "La lluvia de las últimas 2 horas sobre Pals, el Empordà y la Costa Brava, cada 10 minutos. Dale al play para ver hacia dónde se mueve.",
    loading: "Cargando el radar…",
    error: "El radar no está disponible ahora mismo. Vuelve a intentarlo en un rato.",
    play: "Reproducir",
    pause: "Pausa",
    prev: "Imagen anterior",
    next: "Imagen siguiente",
    latest: "Última imagen",
    ago: (m) => `hace ${m} min`,
    now: "ahora",
    pals: "Playa de Pals",
    legend: "Intensidad de la lluvia",
    levels: ["Débil", "Moderada", "Fuerte", "Muy fuerte"],
    howTitle: "Cómo leer el radar",
    how: [
      "El radar detecta las gotas de lluvia en el aire. Cuanto más intenso el color, más fuerte llueve. Las manchas que se repiten igual en todas las imágenes suelen ser ecos falsos, por ejemplo del relieve.",
      "Para saber si va a llover en la playa, reproduce la animación y fíjate en hacia dónde se mueven las manchas y a qué velocidad. Si una zona de lluvia avanza hacia Pals, llegará en poco tiempo.",
      "El radar solo muestra lo que ya ha pasado, no una previsión. Para las próximas horas y días, mira la previsión de la portada.",
    ],
    faqTitle: "Preguntas frecuentes",
    faq: [
      { q: "¿Está lloviendo ahora en Pals?", a: "Mira la última imagen del radar: si sobre el punto de la playa de Pals hay color, está lloviendo o llueve muy cerca. Si no hay nada en un buen radio, no llueve." },
      { q: "¿Cada cuánto se actualiza el radar?", a: "Cada 10 minutos. El mapa muestra las imágenes de las últimas 2 horas y se puede reproducir como una animación." },
      { q: "¿Por qué llueve y el radar no lo muestra?", a: "Una llovizna muy débil o la lluvia muy cerca del suelo pueden quedar por debajo de lo que detecta el radar. También puede haber unos minutos de retraso entre la lluvia y la imagen." },
    ],
    source: "Datos de radar de RainViewer. Mapa: © OpenStreetMap.",
  },
  ca: {
    nav: "Radar de pluja",
    homeTitle: "Radar de pluja en directe",
    homeSub: "Mira si s'acosta la pluja a Pals: últimes 2 hores",
    title: "Radar de pluja a Pals i l'Empordà, en directe",
    description: "Radar de pluja en directe sobre Pals, l'Empordà i la Costa Brava: mira com s'ha mogut la pluja les últimes 2 hores i si s'acosta a la platja.",
    h1: "Radar de pluja a Pals",
    intro: "La pluja de les últimes 2 hores sobre Pals, l'Empordà i la Costa Brava, cada 10 minuts. Prem el play per veure cap a on es mou.",
    loading: "Carregant el radar…",
    error: "El radar no està disponible ara mateix. Torna-ho a provar d'aquí a una estona.",
    play: "Reproduir",
    pause: "Pausa",
    prev: "Imatge anterior",
    next: "Imatge següent",
    latest: "Última imatge",
    ago: (m) => `fa ${m} min`,
    now: "ara",
    pals: "Platja de Pals",
    legend: "Intensitat de la pluja",
    levels: ["Feble", "Moderada", "Forta", "Molt forta"],
    howTitle: "Com llegir el radar",
    how: [
      "El radar detecta les gotes de pluja a l'aire. Com més intens és el color, més fort plou. Les taques que es repeteixen igual a totes les imatges solen ser ecos falsos, per exemple del relleu.",
      "Per saber si plourà a la platja, reprodueix l'animació i fixa't cap a on es mouen les taques i a quina velocitat. Si una zona de pluja avança cap a Pals, hi arribarà aviat.",
      "El radar només mostra el que ja ha passat, no una previsió. Per a les properes hores i dies, mira la previsió de la portada.",
    ],
    faqTitle: "Preguntes freqüents",
    faq: [
      { q: "Plou ara a Pals?", a: "Mira l'última imatge del radar: si sobre el punt de la platja de Pals hi ha color, plou o plou molt a prop. Si no hi ha res en un bon radi, no plou." },
      { q: "Cada quan s'actualitza el radar?", a: "Cada 10 minuts. El mapa mostra les imatges de les últimes 2 hores i es pot reproduir com una animació." },
      { q: "Per què plou i el radar no ho mostra?", a: "Un plugim molt feble o la pluja molt a prop del terra poden quedar per sota del que detecta el radar. També hi pot haver uns minuts de retard entre la pluja i la imatge." },
    ],
    source: "Dades de radar de RainViewer. Mapa: © OpenStreetMap.",
  },
  en: {
    nav: "Rain radar",
    homeTitle: "Live rain radar",
    homeSub: "See if rain is heading for Pals: last 2 hours",
    title: "Live Rain Radar for Pals and the Costa Brava",
    description: "Live rain radar over Pals, the Empordà and the Costa Brava: see how the rain has moved over the last 2 hours and whether it is heading for the beach.",
    h1: "Pals rain radar",
    intro: "Rain over Pals, the Empordà and the Costa Brava for the last 2 hours, every 10 minutes. Press play to see which way it is moving.",
    loading: "Loading the radar…",
    error: "The radar is not available right now. Please try again in a while.",
    play: "Play",
    pause: "Pause",
    prev: "Previous image",
    next: "Next image",
    latest: "Latest image",
    ago: (m) => `${m} min ago`,
    now: "now",
    pals: "Pals beach",
    legend: "Rain intensity",
    levels: ["Light", "Moderate", "Heavy", "Very heavy"],
    howTitle: "How to read the radar",
    how: [
      "The radar picks up raindrops in the air. The stronger the colour, the heavier the rain. Patches that look exactly the same in every image are usually false echoes, from hills for example.",
      "To know whether rain is coming to the beach, play the animation and watch which way the patches move and how fast. If an area of rain is moving towards Pals, it will arrive soon.",
      "The radar only shows what has already happened, not a forecast. For the next hours and days, see the forecast on the home page.",
    ],
    faqTitle: "Frequently asked questions",
    faq: [
      { q: "Is it raining in Pals right now?", a: "Look at the latest radar image: if there is colour over the Pals beach dot, it is raining there or very close by. If there is nothing for some distance around, it is dry." },
      { q: "How often is the radar updated?", a: "Every 10 minutes. The map shows the images from the last 2 hours and can be played as an animation." },
      { q: "Why is it raining but the radar shows nothing?", a: "Very light drizzle, or rain very close to the ground, can fall below what the radar detects. There can also be a few minutes' delay between the rain and the image." },
    ],
    source: "Radar data by RainViewer. Map: © OpenStreetMap.",
  },
  fr: {
    nav: "Radar de pluie",
    homeTitle: "Radar de pluie en direct",
    homeSub: "Voyez si la pluie approche de Pals : 2 dernières heures",
    title: "Radar de pluie en direct à Pals et sur la Costa Brava",
    description: "Radar de pluie en direct sur Pals, l’Empordà et la Costa Brava : voyez comment la pluie s’est déplacée ces 2 dernières heures et si elle approche de la plage.",
    h1: "Radar de pluie à Pals",
    intro: "La pluie des 2 dernières heures sur Pals, l’Empordà et la Costa Brava, toutes les 10 minutes. Appuyez sur lecture pour voir dans quelle direction elle se déplace.",
    loading: "Chargement du radar…",
    error: "Le radar n’est pas disponible pour le moment. Réessayez dans un moment.",
    play: "Lecture",
    pause: "Pause",
    prev: "Image précédente",
    next: "Image suivante",
    latest: "Dernière image",
    ago: (m) => `il y a ${m} min`,
    now: "maintenant",
    pals: "Plage de Pals",
    legend: "Intensité de la pluie",
    levels: ["Faible", "Modérée", "Forte", "Très forte"],
    howTitle: "Comment lire le radar",
    how: [
      "Le radar détecte les gouttes de pluie dans l’air. Plus la couleur est intense, plus il pleut fort. Les taches identiques sur toutes les images sont souvent de faux échos, dus au relief par exemple.",
      "Pour savoir s’il va pleuvoir à la plage, lancez l’animation et regardez dans quelle direction et à quelle vitesse se déplacent les taches. Si une zone de pluie avance vers Pals, elle arrivera bientôt.",
      "Le radar ne montre que ce qui s’est déjà passé, ce n’est pas une prévision. Pour les prochaines heures et les prochains jours, consultez les prévisions de la page d’accueil.",
    ],
    faqTitle: "Questions fréquentes",
    faq: [
      { q: "Pleut-il en ce moment à Pals ?", a: "Regardez la dernière image du radar : s’il y a de la couleur sur le point de la plage de Pals, il pleut sur place ou tout près. S’il n’y a rien dans un bon rayon, il ne pleut pas." },
      { q: "À quelle fréquence le radar est-il mis à jour ?", a: "Toutes les 10 minutes. La carte montre les images des 2 dernières heures et peut être lue comme une animation." },
      { q: "Pourquoi pleut-il alors que le radar ne montre rien ?", a: "Une bruine très faible, ou une pluie très près du sol, peut passer sous le seuil de détection du radar. Il peut aussi y avoir quelques minutes de décalage entre la pluie et l’image." },
    ],
    source: "Données radar de RainViewer. Carte : © OpenStreetMap.",
  },
  de: {
    nav: "Regenradar",
    homeTitle: "Regenradar live",
    homeSub: "Sehen Sie, ob Regen auf Pals zukommt: letzte 2 Stunden",
    title: "Regenradar Pals und Costa Brava – live",
    description: "Regenradar live über Pals, dem Empordà und der Costa Brava: Sehen Sie, wie sich der Regen in den letzten 2 Stunden bewegt hat und ob er auf den Strand zukommt.",
    h1: "Regenradar Pals",
    intro: "Der Regen der letzten 2 Stunden über Pals, dem Empordà und der Costa Brava, alle 10 Minuten. Drücken Sie auf Abspielen, um zu sehen, wohin er zieht.",
    loading: "Radar wird geladen…",
    error: "Das Radar ist gerade nicht verfügbar. Bitte versuchen Sie es später noch einmal.",
    play: "Abspielen",
    pause: "Pause",
    prev: "Vorheriges Bild",
    next: "Nächstes Bild",
    latest: "Neuestes Bild",
    ago: (m) => `vor ${m} Min.`,
    now: "jetzt",
    pals: "Strand von Pals",
    legend: "Regenstärke",
    levels: ["Leicht", "Mäßig", "Stark", "Sehr stark"],
    howTitle: "So lesen Sie das Radar",
    how: [
      "Das Radar erfasst Regentropfen in der Luft. Je kräftiger die Farbe, desto stärker regnet es. Flecken, die auf allen Bildern gleich aussehen, sind meist Fehlechos, zum Beispiel von Bergen.",
      "Um zu wissen, ob Regen zum Strand kommt, spielen Sie die Animation ab und achten Sie darauf, wohin und wie schnell sich die Flecken bewegen. Zieht ein Regengebiet auf Pals zu, ist es bald da.",
      "Das Radar zeigt nur, was schon passiert ist, keine Vorhersage. Für die nächsten Stunden und Tage sehen Sie sich die Vorhersage auf der Startseite an.",
    ],
    faqTitle: "Häufige Fragen",
    faq: [
      { q: "Regnet es gerade in Pals?", a: "Sehen Sie sich das neueste Radarbild an: Ist über dem Punkt des Strandes von Pals Farbe, regnet es dort oder ganz in der Nähe. Ist im weiten Umkreis nichts zu sehen, ist es trocken." },
      { q: "Wie oft wird das Radar aktualisiert?", a: "Alle 10 Minuten. Die Karte zeigt die Bilder der letzten 2 Stunden und lässt sich als Animation abspielen." },
      { q: "Warum regnet es, aber das Radar zeigt nichts?", a: "Sehr leichter Nieselregen oder Regen sehr nah am Boden kann unter der Erfassungsgrenze des Radars liegen. Außerdem kann es einige Minuten dauern, bis der Regen im Bild erscheint." },
    ],
    source: "Radardaten von RainViewer. Karte: © OpenStreetMap.",
  },
  nl: {
    nav: "Buienradar",
    homeTitle: "Live buienradar",
    homeSub: "Zie of er regen naar Pals komt: afgelopen 2 uur",
    title: "Buienradar Pals en de Costa Brava, live",
    description: "Live buienradar boven Pals, de Empordà en de Costa Brava: zie hoe de regen de afgelopen 2 uur is getrokken en of die richting het strand komt.",
    h1: "Buienradar Pals",
    intro: "De regen van de afgelopen 2 uur boven Pals, de Empordà en de Costa Brava, elke 10 minuten. Druk op afspelen om te zien welke kant het op trekt.",
    loading: "Radar laden…",
    error: "De radar is nu niet beschikbaar. Probeer het straks nog eens.",
    play: "Afspelen",
    pause: "Pauze",
    prev: "Vorige afbeelding",
    next: "Volgende afbeelding",
    latest: "Nieuwste afbeelding",
    ago: (m) => `${m} min geleden`,
    now: "nu",
    pals: "Strand van Pals",
    legend: "Regenintensiteit",
    levels: ["Licht", "Matig", "Zwaar", "Zeer zwaar"],
    howTitle: "Zo lees je de radar",
    how: [
      "De radar ziet regendruppels in de lucht. Hoe feller de kleur, hoe harder het regent. Vlekken die op elke afbeelding precies gelijk zijn, zijn meestal valse echo's, bijvoorbeeld van bergen.",
      "Wil je weten of er regen naar het strand komt, speel dan de animatie af en kijk welke kant de vlekken op gaan en hoe snel. Trekt een regengebied richting Pals, dan is het er snel.",
      "De radar laat alleen zien wat al gebeurd is, geen verwachting. Voor de komende uren en dagen kijk je naar de verwachting op de startpagina.",
    ],
    faqTitle: "Veelgestelde vragen",
    faq: [
      { q: "Regent het nu in Pals?", a: "Kijk naar de nieuwste radarafbeelding: zit er kleur op de stip van het strand van Pals, dan regent het daar of vlakbij. Is er in de wijde omtrek niets te zien, dan is het droog." },
      { q: "Hoe vaak wordt de radar bijgewerkt?", a: "Elke 10 minuten. De kaart toont de afbeeldingen van de afgelopen 2 uur en kun je als animatie afspelen." },
      { q: "Waarom regent het terwijl de radar niets laat zien?", a: "Heel lichte motregen of regen vlak boven de grond kan onder de detectiegrens van de radar blijven. Ook kan het een paar minuten duren voordat de regen op de afbeelding verschijnt." },
    ],
    source: "Radargegevens van RainViewer. Kaart: © OpenStreetMap.",
  },
};
