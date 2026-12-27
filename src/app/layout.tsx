import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PICA — Maison di Orologeria | Collezione Tank & Quadranti d'Autore",
  description:
    "Scopri la collezione PICA: orologi rettangolari in finitura oro con quadranti d'autore in piccole serie e consulenza privata dedicata.",
  openGraph: {
    title: "PICA — Maison di Orologeria",
    description:
      "L'architettura del tempo, scolpita sul quadrante. Collezione esclusiva PICA.",
    locale: "it_IT",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#060607",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="it"
      className={`${cormorant.variable} ${jakarta.variable} dark`}
    >
      <body className="bg-[#060607] text-[#F4F5F7] antialiased selection:bg-[#D4AF6A]/30 selection:text-[#FFF6E0]">
        {children}
      </body>
    </html>
  );
}
