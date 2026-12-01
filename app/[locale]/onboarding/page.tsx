import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { getTranslations } from "next-intl/server";
import OnboardingIntro from "@/components/onboarding/OnboardingIntro";
import { ONBOARDING_PATH } from "@/lib/formRoutes";
import { localizedMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/onboarding">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "Metadata.onboarding" });
  return {
    title: t("title"),
    description: t("description"),
    ...localizedMetadata(ONBOARDING_PATH, locale as Locale),
  };
}

export default function OnboardingPage() {
  return <OnboardingIntro />;
}
