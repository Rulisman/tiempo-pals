import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "El tiempo en la playa de Pals",
    short_name: "Pals",
    description: "Viento, temperatura del aire y del agua, olas y previsión en la Platja de Pals",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0a2a4f",
    theme_color: "#0a2a4f",
    lang: "es",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
