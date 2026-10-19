import type { Metadata } from "next";
import { Newsreader, Poppins } from "next/font/google";
import "./globals.css";
import { JsonLd } from "@/components/json-ld";
import { Analytics } from "@/components/analytics";
import {
  BRAND,
  DIFFERENTIATOR,
  ENTITY_DEFINITION,
  ENTITY_SHORT,
  LOGO_URL,
  SITE_URL,
  TAGLINE,
  readyToUseCapabilities,
} from "@/lib/site";

const poppins = Poppins({
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

// NOTE: Do not set `alternates.canonical` here. Child routes inherit it, which
// previously canonicalised every page to "/". Pages set their own via pageMetadata().
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Rhinover | Customizable CRM & Business Operating System",
    template: "%s | Rhinover",
  },
  description:
    "Rhinover is a customizable CRM for growing businesses. Manage leads, contacts, deals and follow-ups, or have a CRM built around the way your business works.",
  applicationName: BRAND,
  icons: {
    icon: "/logos/app-icon.png",
    shortcut: "/logos/app-icon.png",
    apple: "/logos/app-icon.png",
  },
  robots: { index: true, follow: true },
  openGraph: { type: "website", siteName: BRAND, locale: "en_US" },
  twitter: { card: "summary_large_image" },
  verification: {
    google: process.env.NEXT_PUBLIC_GSC_VERIFICATION || "YOUR_GSC_VERIFICATION_CODE",
    other: {
      "msvalidate.01": process.env.NEXT_PUBLIC_BING_VERIFICATION || "YOUR_BING_VERIFICATION_CODE",
    },
  },
};

const organizationGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: BRAND,
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: LOGO_URL },
      slogan: TAGLINE,
      description: ENTITY_SHORT,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: BRAND,
      description: ENTITY_SHORT,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#software`,
      name: BRAND,
      url: SITE_URL,
      applicationCategory: "BusinessApplication",
      applicationSubCategory: "Customer relationship management (CRM)",
      operatingSystem: "Web browser",
      description: `${ENTITY_DEFINITION} ${DIFFERENTIATOR}`,
      featureList: [...readyToUseCapabilities],
      publisher: { "@id": `${SITE_URL}/#organization` },
      offers: {
        "@type": "Offer",
        name: "Free ready-to-use CRM",
        price: "0",
        priceCurrency: "USD",
        url: `${SITE_URL}/register`,
      },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${poppins.variable} ${newsreader.variable} font-sans h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <JsonLd data={organizationGraph} />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
