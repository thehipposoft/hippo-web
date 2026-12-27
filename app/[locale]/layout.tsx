import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import ChristmasDecorations from "@/components/christmas/ChristmasDecorations";
import LocaleSwitcher from "@/components/LocaleSwitcher";
import SmoothScroll from "@/components/SmoothScroll";
import { routing } from "@/i18n/routing";
import { fontVariables } from "@/lib/fonts";
import { OG_LOCALE, SHARE_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo";
import "../globals.css";
import GoogleAnalytics from "@/components/GoogleAnalytics";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "Metadata" });
  const title = t("siteTitle");
  const description = t("description");
  // Base para todo el sitio. Las páginas pisan title/description y su openGraph (que ya incluye la
  // imagen, ver lib/seo.ts); twitter no lo define ninguna página, así que se hereda de acá.
  return {
    metadataBase: new URL(SITE_URL),
    applicationName: SITE_NAME,
    title,
    description,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: OG_LOCALE[locale],
      title,
      description,
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [SHARE_IMAGE],
    },
  };
}

// Una versión estática por idioma; Next la combina con los generateStaticParams de las rutas hijas
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  return (
    <html lang={locale} className={`${fontVariables} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <NextIntlClientProvider>
          <SmoothScroll />
          <GoogleAnalytics />
          <LocaleSwitcher />
          {/* Adornos navideños: se muestran solos hasta fin de diciembre (lib/christmas.ts) */}
          <ChristmasDecorations />
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
