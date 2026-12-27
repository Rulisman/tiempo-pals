import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MeteoPals · Platja de Pals",
    short_name: "MeteoPals",
    description: "Wind, sea temperature, waves and forecast for Platja de Pals beach (Costa Brava)",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0a2a4f",
    theme_color: "#0a2a4f",
    lang: "en",
    id: "/",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
