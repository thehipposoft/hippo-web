import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { getTranslations } from "next-intl/server";
import OnboardingWizard from "@/components/onboarding/OnboardingWizard";
import { ONBOARDING_FORM_PATH } from "@/lib/formRoutes";
import { localizedMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/onboarding/form">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "Metadata.onboarding" });
  return {
    title: t("title"),
    description: t("description"),
    ...localizedMetadata(ONBOARDING_FORM_PATH, locale as Locale),
    robots: { index: false, follow: true },
  };
}

export default function OnboardingFormPage() {
  return <OnboardingWizard />;
}
