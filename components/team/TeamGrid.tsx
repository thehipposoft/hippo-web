import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { TEAM_MEMBERS, TEAM_SECTION } from "@/lib/team";

/** /team · los tres integrantes juntos, cada uno con link a su tarjeta personal (/team/[member]) */
export default async function TeamGrid() {
  const t = await getTranslations("Team");

  return (
    <main className="flex min-h-svh flex-col gap-12 bg-[#f6f7f1] px-[7.5%] py-24 text-brand-darkblue md:gap-16">
      <header className="flex max-w-3xl flex-col gap-4">
        <h1 className="font-display text-statement font-bold leading-none">{t("index.title")}</h1>
        <p className="text-[clamp(1rem,1.3vw,1.4rem)]">{t("index.description")}</p>
      </header>

      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {TEAM_MEMBERS.map((member) => {
          const [firstName, ...rest] = member.name.split(" ");
          const whatsappNumber = member.whatsapp.replace(/[^\d]/g, "");
          return (
            <li
              key={member.slug}
              className="flex flex-col items-center gap-6 rounded-3xl bg-white px-6 py-10 text-center shadow-[0_22px_32px_-12px_var(--color-brand-pink)]"
            >
              <div className="relative size-36 overflow-hidden rounded-full ring-4 ring-brand-darkblue">
                <Image src={member.photoSrc} alt={member.name} fill sizes="144px" className="object-cover" />
              </div>

              <div className="flex flex-col gap-1">
                <h2 className="font-display text-2xl font-bold">
                  {firstName}
                  {rest.length > 0 && <span className="font-light"> {rest.join(" ")}</span>}
                </h2>
                <p className="text-brand-blue">{t(`members.${member.slug}.role`)}</p>
              </div>

              <div className="mt-auto flex w-full flex-col gap-3">
                <a
                  href={`mailto:${member.email}`}
                  className="w-full truncate rounded-full border border-brand-darkblue/20 px-5 py-2.5 text-sm transition-colors hover:bg-brand-darkblue/5"
                >
                  {member.email}
                </a>
                <a
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full rounded-full bg-brand-darkblue px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
                >
                  WhatsApp
                </a>
                <Link
                  href={`/${TEAM_SECTION}/${member.slug}`}
                  className="text-sm underline decoration-brand-blue decoration-2 underline-offset-4 transition-colors hover:text-brand-blue"
                >
                  {t("index.viewCard", { name: firstName })}
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
