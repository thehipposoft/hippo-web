import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

// URL pública del sitio (canonical, alternates, sitemap). Se puede pisar con NEXT_PUBLIC_SITE_URL.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.thehipposoft.com").replace(/\/$/, "");

export const OG_LOCALE: Record<Locale, string> = { es: "es_AR", en: "en_US" };

export const SITE_NAME = "Hippo";

/**
 * Imagen al compartir (WhatsApp, redes, Slack…): 1200×630 y liviana (versión optimizada de
 * public/assets/images/hippo_meta.jpg). Va en todo openGraph: Next reemplaza el openGraph del layout
 * entero cuando una página define el suyo, así que no alcanza con ponerla solo en el layout.
 */
export const SHARE_IMAGE = {
  url: "/assets/images/hippo_meta_og.jpg",
  width: 1200,
  height: 630,
  alt: SITE_NAME,
  type: "image/jpeg",
};

/** Ruta de `href` (sin locale, p. ej. "/about") en un idioma: es sin prefijo, en con /en */
export function localizedPath(href: string, locale: Locale): string {
  return getPathname({ href, locale });
}

/** canonical + alternates (es, en, x-default → sin prefijo) + openGraph (locale, url, imagen) para una ruta */
export function localizedMetadata(href: string, locale: Locale): Pick<Metadata, "alternates" | "openGraph"> {
  return {
    alternates: {
      canonical: localizedPath(href, locale),
      languages: {
        ...Object.fromEntries(routing.locales.map((l) => [l, localizedPath(href, l)])),
        "x-default": localizedPath(href, routing.defaultLocale),
      },
    },
    openGraph: {
      type: "website",
      locale: OG_LOCALE[locale],
      alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      url: localizedPath(href, locale),
      siteName: SITE_NAME,
      images: [SHARE_IMAGE],
    },
  };
}
