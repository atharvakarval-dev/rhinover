import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Rhinover | Customizable CRM & Business Operating System",
  description: "Rhinover is a customizable CRM for growing businesses. Manage leads, contacts, deals, tasks and workflows—or have a CRM built around your business.",
  metadataBase: new URL("https://rhinover.com"),
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} font-sans h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": "https://rhinover.com/#organization",
                  "name": "Rhinover",
                  "url": "https://rhinover.com",
                  "logo": "https://rhinover.com/icon.png",
                  "description": "Rhinover is a customizable CRM and business operating system for growing businesses.",
                  "sameAs": []
                },
                {
                  "@type": "WebSite",
                  "@id": "https://rhinover.com/#website",
                  "url": "https://rhinover.com",
                  "name": "Rhinover",
                  "publisher": {
                    "@id": "https://rhinover.com/#organization"
                  }
                },
                {
                  "@type": "SoftwareApplication",
                  "@id": "https://rhinover.com/#software",
                  "name": "Rhinover",
                  "applicationCategory": "BusinessApplication",
                  "operatingSystem": "Web",
                  "description": "Customizable CRM and business operating system.",
                  "url": "https://rhinover.com"
                }
              ]
            }).replace(/</g, "\\u003c"),
          }}
        />
        {children}
      </body>
    </html>
  );
}
