import "./globals.css";
import "./layout.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { legalInfo } from "@/lib/published-content";
import { CookieConsent } from "@/components/cookie-consent";
import { Motion } from "@/components/motion";
import {
  gaMeasurementId,
  siteDescription,
  siteName,
  siteUrl,
  whatsappUrl,
} from "@/lib/site";

const geist = localFont({
  src: "../assets/fonts/Geist-Variable.woff2",
  display: "swap",
  weight: "100 900",
  variable: "--font-geist",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} | Software a medida`,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  icons: { icon: "/brand/favicon.svg" },
  openGraph: {
    type: "website",
    locale: "es_PE",
    url: `${siteUrl}/`,
    siteName,
    title: `${siteName} | Software a medida`,
    description: siteDescription,
  },
  twitter: {
    card: "summary",
    title: `${siteName} | Software a medida`,
    description: siteDescription,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    url: `${siteUrl}/`,
  };

  return (
    <html lang="es" className={geist.variable}>
      <body>
        <a href="#contenido" className="skip-link">
          Saltar al contenido
        </a>
        <SiteHeader whatsappUrl={whatsappUrl} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteSchema).replace(/</g, "\\u003c"),
          }}
        />
        {children}
        <SiteFooter legal={legalInfo()} />
        <CookieConsent gaId={gaMeasurementId} />
        <Motion />
      </body>
    </html>
  );
}
