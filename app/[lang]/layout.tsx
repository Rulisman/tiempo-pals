import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Outfit } from "next/font/google";
import "../globals.css";
import { SITE_URL } from "@/lib/site";
import { LANGS, isLang } from "@/lib/i18n";
import { PrefsProvider } from "@/components/prefs";
import BackToTop from "@/components/back-to-top";

export const dynamicParams = false;
export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "MeteoPals",
  robots: { index: true, follow: true },
  verification: { google: "C3YPzJazTTt6tnN77Od3IIfgdz8mqrdvDmNfTbfPxrU" },
  icons: { icon: "/favicon-64.png", apple: "/apple-touch-icon.png" },
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "MeteoPals", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0a2a4f",
};

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700", "800"],
});

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang}>
      <body className={`${outfit.variable} antialiased`}>
        <PrefsProvider lang={lang}>
          {children}
          <BackToTop />
        </PrefsProvider>
      </body>
    </html>
  );
}
