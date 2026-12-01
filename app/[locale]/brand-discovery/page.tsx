import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { getTranslations } from "next-intl/server";
import BrandDiscoveryWizard from "@/components/brand-discovery/BrandDiscoveryWizard";
import { BRAND_DISCOVERY_PATH } from "@/lib/formRoutes";
import { localizedMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/brand-discovery">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "Metadata.brandDiscovery" });
  return {
    title: t("title"),
    description: t("description"),
    ...localizedMetadata(BRAND_DISCOVERY_PATH, locale as Locale),
    // Formulario que se comparte por link con clientes: fuera de los buscadores
    robots: { index: false, follow: false },
  };
}

export default function BrandDiscoveryPage() {
  return <BrandDiscoveryWizard />;
}
