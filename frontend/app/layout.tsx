import { Toaster } from "sonner";

import CustomQueryClientProvider from "@/contexts/react-query/query-client-provider";

import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="en" className="antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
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
 