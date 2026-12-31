/* Dirección pública de la web (para Google, el mapa del sitio y las redes sociales) */
export const SITE_URL = "https://meteopals.com";

/* Fecha del último cambio de contenido de cada página, para el mapa del sitio.
   Cámbiala solo cuando cambie el texto de esa página: si cambia en cada publicación, Google deja de fiarse. */
export const LASTMOD = {
  home: "2026-12-31",
  "/sea-temperature": "2026-12-28",
  "/about": "2026-12-30",
  "/kitesurf-windsurf": "2026-12-29",
  "/radar": "2026-12-31",
  travel: "2026-12-28",
} as const;
