"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap } from "gsap";
import { Observer } from "gsap/Observer";
import { useTranslations } from "next-intl";
import { QRCodeSVG } from "qrcode.react";
import { teamCardTransition } from "@/animations/team/cardSwipe";
import type { TeamMember } from "@/lib/team";
import HippoCharacterIllustration from "./HippoCharacterIllustration";
import HippoFullColorLogo from "./HippoFullColorLogo";

gsap.registerPlugin(Observer);

type TeamCardProps = Omit<TeamMember, "slug"> & { role: string };

// Orden de los paneles: deslizar a la derecha avanza, a la izquierda retrocede.
const VIEWS = ["hippo", "card", "qr", "contact"] as const;
type View = (typeof VIEWS)[number];
const CARD_INDEX = VIEWS.indexOf("card");

const QR_FG = "#221b35";

/** vCard 3.0 para guardar el contacto escaneando el QR (\r\n según el spec) */
function buildVCard({ name, role, email, whatsapp }: Pick<TeamCardProps, "name" | "role" | "email" | "whatsapp">) {
  const parts = name.trim().split(/\s+/);
  const lastName = parts.length > 1 ? parts[parts.length - 1] : "";
  const givenNames = parts.length > 1 ? parts.slice(0, -1).join(" ") : parts[0];

  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${lastName};${givenNames};;;`,
    `FN:${name}`,
    `TITLE:${role}`,
    "ORG:HippoSoft",
    `EMAIL;TYPE=INTERNET:${email}`,
    `TEL;TYPE=CELL:${whatsapp}`,
    "URL:https://www.thehipposoft.com",
    "END:VCARD",
  ].join("\r\n");
}

const ArrowIcon = ({ dir, className = "" }: { dir: "left" | "right"; className?: string }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
    <path
      d={dir === "right" ? "M5 12h14M13 6l6 6-6 6" : "M19 12H5M11 6l-6 6 6 6"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const UpArrow = () => (
  <svg width="24" height="32" viewBox="0 0 24 32" fill="none" aria-hidden className="text-brand-darkpink motion-safe:animate-bounce-arrow">
    <path d="M12 30V2M2 12l10-10 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const pillButton =
  "flex cursor-pointer items-center gap-2 rounded-full border border-brand-darkblue/20 px-5 py-2.5 text-sm text-brand-darkblue transition-colors hover:bg-brand-darkblue/5";
const hintButton =
  "flex cursor-pointer items-center gap-2 text-sm text-brand-darkblue transition-colors hover:text-brand-darkblue/70";

export default function TeamCard({ name, role, photoSrc, email, whatsapp }: TeamCardProps) {
  const t = useTranslations("Team.card");
  const whatsappNumber = whatsapp.replace(/[^\d]/g, "");
  const [firstName, ...restNameParts] = name.split(" ");
  const restName = restNameParts.join(" ");

  const wrapperRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<Record<View, HTMLDivElement | null>>({ hippo: null, card: null, qr: null, contact: null });
  const goToRef = useRef<(target: View) => void>(() => {});
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const [view, setView] = useState<View>("card");
  const [pageUrl, setPageUrl] = useState("https://www.thehipposoft.com");
  const vCard = buildVCard({ name, role, email, whatsapp });

  useEffect(() => {
    // La URL real (con locale) solo se conoce en el cliente
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPageUrl(window.location.href);
  }, []);

  // La transición en curso se mata solo al desmontar (al cambiar `view` tiene que seguir corriendo)
  useEffect(() => () => void tlRef.current?.kill(), []);

  useEffect(() => {
    const currentIndex = VIEWS.indexOf(view);

    goToRef.current = (target) => {
      if (target === view) return;
      const from = panelRefs.current[view];
      const to = panelRefs.current[target];
      if (!from || !to) return;
      setView(target);
      tlRef.current?.progress(1).kill();
      tlRef.current = teamCardTransition({ from, to, fromIndex: currentIndex, toIndex: VIEWS.indexOf(target), cardIndex: CARD_INDEX });
    };

    const observer = Observer.create({
      target: wrapperRef.current,
      type: "touch,pointer",
      tolerance: 70,
      onRight: () => {
        if (currentIndex < VIEWS.length - 1) goToRef.current(VIEWS[currentIndex + 1]);
      },
      onLeft: () => {
        if (currentIndex > 0) goToRef.current(VIEWS[currentIndex - 1]);
      },
    });

    return () => observer.kill();
  }, [view]);

  const panelClass = (target: View) =>
    `absolute inset-0 z-0 flex flex-col items-center justify-center gap-6 text-center opacity-0 ${
      view === target ? "pointer-events-auto" : "pointer-events-none"
    }`;

  const qrPanel = (target: "qr" | "contact", value: string, size: number, caption: ReactNode, mirrored: boolean) => (
    <div ref={(el) => { panelRefs.current[target] = el; }} aria-hidden={view !== target} inert={view !== target} className={panelClass(target)}>
      <div className="relative">
        <Image
          src="/assets/icons/h-stamp.png"
          alt=""
          width={64}
          height={64}
          className={`absolute -top-16 size-14 ${mirrored ? "-left-12" : "-right-12"}`}
        />
        <Image
          src="/assets/icons/forma-1.svg"
          alt=""
          width={56}
          height={56}
          className={`absolute -bottom-6 z-0 size-14 ${mirrored ? "-right-16" : "-left-16"}`}
        />
        <div className="relative z-10 rounded-3xl bg-white p-4 shadow-[0_22px_32px_-12px_var(--color-brand-pink)]">
          <QRCodeSVG value={value} size={size} bgColor="#FFFFFF" fgColor={QR_FG} level="M" />
        </div>
      </div>

      <UpArrow />

      <p className="max-w-64 text-sm text-brand-darkblue">{caption}</p>
      <button type="button" onClick={() => goToRef.current("card")} className={pillButton}>
        <ArrowIcon dir="left" />
        {t("back")}
      </button>

      {target === "qr" && (
        <button type="button" onClick={() => goToRef.current("contact")} className={hintButton}>
          {t("swipeToSave")}
          <ArrowIcon dir="right" className="motion-safe:animate-swipe-hint" />
        </button>
      )}

      <HippoFullColorLogo className="mt-4 w-40" />
    </div>
  );

  return (
    <main className="relative flex min-h-svh items-center justify-center bg-[#f6f7f1] px-6 py-16">
      <div ref={wrapperRef} className="relative w-full max-w-sm touch-pan-y select-none overflow-hidden">
        {qrPanel("qr", pageUrl, 176, t("scanToOpen"), false)}
        {qrPanel("contact", vCard, 200, t("scanToSave", { name: firstName }), true)}

        <div ref={(el) => { panelRefs.current.hippo = el; }} aria-hidden={view !== "hippo"} inert={view !== "hippo"} className={panelClass("hippo")}>
          <HippoCharacterIllustration className="w-40" />
          <p className="max-w-64 text-sm text-brand-darkblue">{t("hippoHello")}</p>
          <button type="button" onClick={() => goToRef.current("card")} className={pillButton}>
            {t("back")}
            <ArrowIcon dir="right" />
          </button>
        </div>

        <div
          ref={(el) => { panelRefs.current.card = el; }}
          aria-hidden={view !== "card"}
          inert={view !== "card"}
          className={`relative z-10 flex w-full flex-col items-center gap-8 text-center ${
            view === "card" ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <HippoFullColorLogo className="w-48" />

          <div className="relative size-40 overflow-hidden rounded-full ring-4 ring-brand-darkblue">
            <Image src={photoSrc} alt={name} fill sizes="160px" priority className="object-cover" />
          </div>

          <div className="flex flex-col gap-1">
            <h1 className="font-display text-3xl font-bold text-brand-darkblue">
              {firstName}
              {restName && <span className="font-light"> {restName}</span>}
            </h1>
            <p className="text-lg text-brand-blue">{role}</p>
          </div>

          <div className="mt-4 flex w-full flex-col gap-4">
            <a
              href={`mailto:${email}`}
              className="flex w-full items-center justify-center gap-3 rounded-full border border-brand-darkblue/20 px-6 py-3 text-brand-darkblue transition-colors hover:bg-brand-darkblue/5"
            >
              <svg width="25" height="15" viewBox="0 0 24 18" fill="none" aria-hidden>
                <path d="M.075 2.333A3 3 0 0 1 3 0h18a3 3 0 0 1 2.925 2.333L12 9.62.075 2.332ZM0 4.045v10.656l8.704-5.337L0 4.045Zm10.142 6.2-9.855 6.04A3 3 0 0 0 3 18h18a3 3 0 0 0 2.712-1.716l-9.855-6.04L12 11.378l-1.858-1.136v.002Zm5.154-.879L24 14.701V4.046l-8.704 5.318v.002Z" fill="currentColor" />
              </svg>
              <span>{email}</span>
            </a>

            <a
              href={`https://wa.me/${whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-3 rounded-full bg-brand-darkblue px-6 py-3 font-medium text-white transition-opacity hover:opacity-90"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M17.6 6.32A7.85 7.85 0 0 0 12.05 4 8.05 8.05 0 0 0 4 12.05a7.98 7.98 0 0 0 1.07 4.02L4 20l4.05-1.06a8 8 0 0 0 3.99 1.02h.01a8.05 8.05 0 0 0 8.05-8.05 7.85 7.85 0 0 0-2.5-5.6Zm-5.55 12.4h-.01a6.7 6.7 0 0 1-3.4-.93l-.24-.14-2.4.63.64-2.34-.16-.24a6.62 6.62 0 0 1-1.02-3.55 6.7 6.7 0 0 1 6.7-6.7 6.65 6.65 0 0 1 4.73 1.96 6.63 6.63 0 0 1 1.96 4.72 6.7 6.7 0 0 1-6.8 6.59Zm3.67-5.02c-.2-.1-1.18-.58-1.36-.65-.18-.07-.32-.1-.45.1-.13.2-.51.65-.63.78-.12.13-.23.15-.43.05a5.44 5.44 0 0 1-1.6-.99 6.01 6.01 0 0 1-1.1-1.37c-.12-.2 0-.31.09-.4.1-.1.2-.24.3-.36.1-.12.14-.2.2-.34.07-.13.04-.25-.01-.35-.05-.1-.45-1.09-.62-1.49-.16-.39-.33-.34-.45-.34h-.39c-.13 0-.34.05-.52.24-.18.2-.68.67-.68 1.63s.7 1.9.8 2.03c.1.13 1.38 2.11 3.35 2.96.47.2.83.32 1.12.41.47.15.9.13 1.24.08.38-.06 1.18-.48 1.34-.95.17-.46.17-.86.12-.95-.05-.09-.18-.15-.38-.25Z" fill="currentColor" />
              </svg>
              <span>WhatsApp</span>
            </a>
          </div>

          <div className="mt-2 flex flex-col items-center gap-1">
            <button type="button" onClick={() => goToRef.current("qr")} className={hintButton}>
              {t("swipeToQr")}
              <ArrowIcon dir="right" className="motion-safe:animate-swipe-hint" />
            </button>
            <button type="button" onClick={() => goToRef.current("hippo")} className={hintButton}>
              <ArrowIcon dir="left" className="motion-safe:animate-swipe-hint-left" />
              {t("swipeToHippo")}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
