import type { Metadata } from "next";
import type { Locale } from "next-intl";
import { getTranslations } from "next-intl/server";
import TeamGrid from "@/components/team/TeamGrid";
import { TEAM_SECTION } from "@/lib/team";
import { localizedMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]/team">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "Team.index" });
  return {
    title: `${t("title")} · Hippo`,
    description: t("description"),
    ...localizedMetadata(`/${TEAM_SECTION}`, locale as Locale),
  };
}

export default function TeamPage() {
  return <TeamGrid />;
}
