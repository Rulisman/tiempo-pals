import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site";

const DESCRIPTION =
  "El tiempo en la Platja de Pals (Costa Brava): viento y tramontana, temperatura del aire y del agua, olas, previsión a 7 días e histórico de lluvia, temperatura y viento.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "El tiempo en la playa de Pals: viento, agua y olas",
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  verification: { google: "C3YPzJazTTt6tnN77Od3IIfgdz8mqrdvDmNfTbfPxrU" },
  icons: { icon: "/favicon-64.png", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Pals", statusBarStyle: "black-translucent" },
  openGraph: {
    title: "El tiempo en la playa de Pals: viento, agua y olas",
    description: DESCRIPTION,
    type: "website",
    url: "/",
    locale: "es_ES",
    images: [{ url: "/icon-512.png", width: 512, height: 512, alt: "El tiempo en la playa de Pals" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0a2a4f",
};

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className={`${outfit.variable} antialiased`}>{children}</body>
    </html>
  );
}
