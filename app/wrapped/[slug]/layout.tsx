import type { ReactNode } from "react";
import { Instrument_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import { inter, newBlack } from "@/lib/fonts";
import { getStaticParams, getWrapped } from "@/lib/wrapped";
import "../../globals.css";

// Texto del resumen (los títulos van con NewBlack: font-display)
const instrument = Instrument_Sans({ subsets: ["latin"], display: "swap", variable: "--font-instrument" });

export const generateStaticParams = getStaticParams;

/**
 * Root layout propio de los resúmenes anuales (/wrapped/[slug]): segundo root layout junto a
 * app/[locale]/layout.tsx. Sin menú, selector de idioma, smooth scroll ni adornos de la web,
 * y con el idioma del cliente (puede ser uno que la web no tiene, como alemán).
 */
export default async function WrappedLayout({ children, params }: { children: ReactNode; params: Promise<{ slug: string }> }) {
  const data = getWrapped((await params).slug);
  if (!data) notFound();
  return (
    <html lang={data.lang} className={`${newBlack.variable} ${inter.variable} ${instrument.variable} antialiased`}>
      <body className="m-0">
        <GoogleAnalytics />
        {children}
      </body>
    </html>
  );
}
