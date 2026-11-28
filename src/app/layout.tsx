import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { VisitorTracker } from "@/components/VisitorTracker";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const SITE_URL = "https://the-matria.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "MATRIA — An unfinished idea about women, power, liberation and humanity.",
  description:
    "An unfinished idea about women, power, liberation and humanity. Open to ideas, criticism, and contributions from everyone.",
  keywords: [
    "Matria",
    "women",
    "philosophy",
    "civilization",
    "women's history",
    "liberation",
    "founding inquiry",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "MATRIA",
    description: "An unfinished idea about women, power, liberation and humanity.",
    url: SITE_URL,
    siteName: "MATRIA",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "MATRIA — An unfinished idea about women, power, liberation and humanity.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MATRIA",
    description: "An unfinished idea about women, power, liberation and humanity.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1A17] antialiased">
        <AuthProvider>
          <VisitorTracker />
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </AuthProvider>
      </body>
    </html>
  );
}
