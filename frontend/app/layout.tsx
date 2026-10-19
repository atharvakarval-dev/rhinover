import { Toaster } from "@/components/ui/sonner";

import CustomQueryClientProvider from "@/contexts/react-query/query-client-provider";

import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";
import "./globals.css";

const inter = Inter({
  weight: ["300", "400", "500", "600", "700"],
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

export const metadata: Metadata = {
  title: "Rhinover — Intelligent CRM System",
  description: "A CRM system that adapts to how your business works.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${newsreader.variable} font-sans h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <CustomQueryClientProvider>
          <Toaster />
          {children}
        </CustomQueryClientProvider>
      </body>
    </html>
  );
}
 