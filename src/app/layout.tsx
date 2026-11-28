import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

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

export const metadata: Metadata = {
  title: "MATRIA — An Unfinished Idea About Women, Power, Liberation and Humanity",
  description:
    "Matria is an emerging philosophical and spiritual inquiry exploring what humanity could become when women's experiences and power are no longer secondary to civilization. Read, question, criticize, and contribute.",
  keywords: [
    "Matria",
    "women",
    "philosophy",
    "civilization",
    "women's history",
    "liberation",
    "founding inquiry",
  ],
  openGraph: {
    title: "MATRIA — An Unfinished Idea",
    description:
      "What would humanity become if the voices, experiences and power of women were no longer treated as secondary to civilization?",
    type: "website",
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
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </AuthProvider>
      </body>
    </html>
  );
}

