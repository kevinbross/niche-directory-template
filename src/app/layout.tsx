import type { Metadata } from "next";
import { Inter, Fraunces } from "next/font/google";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { defaultOpenGraph } from "@/lib/seo";
import { ALLOW_INDEXING, SITE_NAME, SITE_DESCRIPTION } from "@/lib/config";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["600"],
  display: "swap",
});

export const metadata: Metadata = {
  // TODO: Update metadataBase with your production URL
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://yourdomain.com"),
  title: `${SITE_NAME} - ${SITE_DESCRIPTION}`,
  description: SITE_DESCRIPTION,
  icons: {
    // TODO: Add your favicon files to public/images/logo/
    icon: '/favicon.svg',
  },
  openGraph: {
    ...defaultOpenGraph,
  },
  ...(!ALLOW_INDEXING && {
    robots: { index: false, follow: false },
  }),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} h-full antialiased`}>
      <head>
        {/* TODO: Add your analytics script here */}
      </head>
      <body className="min-h-full flex flex-col font-sans bg-warm-white">
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
