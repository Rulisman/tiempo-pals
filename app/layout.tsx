import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

export const metadata: Metadata = {
  title: "El tiempo en la playa de Pals",
  description: "Viento, temperatura del aire y del agua, olas y previsión a 7 días en la Platja de Pals",
  icons: { icon: "/favicon-64.png", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Pals", statusBarStyle: "black-translucent" },
  openGraph: {
    title: "El tiempo en la playa de Pals",
    description: "Viento, temperatura del aire y del agua, olas y previsión a 7 días en la Platja de Pals",
    type: "website",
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
