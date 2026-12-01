import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ONBOARDING_FORM_PATH } from "@/lib/formRoutes";

/** /onboarding · presentación del formulario de descubrimiento, con CTA al formulario */
export default async function OnboardingIntro() {
  const t = await getTranslations("OnboardingPage");
  const paragraphs = [t("p1"), t("p2"), t("p3"), t("p4")];

  return (
    <main className="relative flex min-h-svh flex-col">
      <Image
        src="/assets/images/onboarding/onboarding.webp"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-right lg:object-center"
      />
      <div className="absolute inset-0 bg-white/60 lg:bg-white/25" aria-hidden />

      <div className="relative z-10 mx-auto flex w-[85vw] max-w-[1100px] flex-col gap-6 pt-28 text-brand-darkblue md:pt-32">
        <h1 className="max-w-4xl font-display text-statement font-bold leading-none">{t("title")}</h1>
        <div className="flex max-w-2xl flex-col gap-3 text-lg font-semibold leading-snug lg:gap-1 lg:text-base">
          {paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <Link
          href={ONBOARDING_FORM_PATH}
          className="mt-2 w-fit rounded-full bg-brand-blue px-8 py-3 font-display font-bold text-brand-darkblue transition-colors duration-300 hover:bg-brand-darkblue hover:text-white"
        >
          {t("cta")}
        </Link>
      </div>
    </main>
  );
}
