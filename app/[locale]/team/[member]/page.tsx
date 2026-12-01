import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Locale } from "next-intl";
import { getTranslations } from "next-intl/server";
import TeamCard from "@/components/team/TeamCard";
import { TEAM_MEMBERS, TEAM_SECTION, getTeamMember } from "@/lib/team";
import { localizedMetadata } from "@/lib/seo";

// Tarjeta personal de cada integrante (/team/diego, /team/juan, /team/majo)
export const instant = false;

export function generateStaticParams() {
  return TEAM_MEMBERS.map(({ slug }) => ({ member: slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/team/[member]">): Promise<Metadata> {
  const { locale, member } = await params;
  const data = getTeamMember(member);
  if (!data) return { title: "Hippo" };
  const t = await getTranslations({ locale: locale as Locale, namespace: "Team.members" });
  const localized = localizedMetadata(`/${TEAM_SECTION}/${data.slug}`, locale as Locale);
  return {
    title: `${data.name} · Hippo`,
    description: t(`${data.slug}.description`),
    ...localized,
    openGraph: { ...localized.openGraph, images: [{ url: data.photoSrc, alt: `${data.name} - HippoSoft` }] },
  };
}

export default async function TeamMemberPage({ params }: PageProps<"/[locale]/team/[member]">) {
  const { locale, member } = await params;
  const data = getTeamMember(member);
  if (!data) notFound();
  const t = await getTranslations({ locale: locale as Locale, namespace: "Team.members" });

  return (
    <TeamCard
      name={data.name}
      role={t(`${data.slug}.role`)}
      photoSrc={data.photoSrc}
      email={data.email}
      whatsapp={data.whatsapp}
    />
  );
}
