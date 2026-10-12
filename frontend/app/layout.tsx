import { Inter } from "next/font/google";
import { Toaster } from "sonner";

import CustomQueryClientProvider from "@/contexts/react-query/query-client-provider";

import type { Metadata } from "next";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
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
    <html lang="en" className={`${inter.variable} antialiased`}>
      <body suppressHydrationWarning={true} className="bg-background text-foreground font-sans min-h-screen">
        <CustomQueryClientProvider>
          <Toaster
            position="bottom-left"
            closeButton
            richColors
          />
          {children}
        </CustomQueryClientProvider>
      </body>
    </html>
  );
}
 