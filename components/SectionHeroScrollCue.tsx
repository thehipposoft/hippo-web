"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import { createScrollCueEnter, createScrollCueScrollOut } from "@/animations/scrollCue";
import ScrollCue from "@/components/ScrollCue";
import { takeHeroArrival } from "@/lib/heroArrival";
import { useGsap } from "@/lib/useGsap";

// Espera a que terminen de dibujarse las líneas (animations/sectionHero.ts) antes de aparecer
const DELAY_AFTER_LINES = 1.6;
// Llegando desde la transición las líneas ya están: aparece enseguida
const DELAY_AFTER_TRANSITION = 0.4;

/**
 * Cartel "scroll" de <SectionHero />. Desktop: abajo a la derecha del recuadro derecho, justo arriba
 * de la línea del 60% y pegado a la vertical que baja (GRID_LINE_RIGHT, 94.5%: por eso right 5.5%).
 * Mobile: arriba de la última horizontal (bottom-14), contra la vertical derecha.
 */
export default function SectionHeroScrollCue() {
  const t = useTranslations("Home");
  const ref = useRef<HTMLDivElement>(null);

  useGsap(
    (wrap) => {
      const removeEnter = createScrollCueEnter(
        wrap.querySelector("[data-hero-scroll]"),
        takeHeroArrival() ? DELAY_AFTER_TRANSITION : DELAY_AFTER_LINES,
      );
      // Se desvanece progresivamente al scrollear la pantalla del hero
      const out = createScrollCueScrollOut(wrap, wrap.parentElement ?? wrap);
      return () => {
        removeEnter();
        out.scrollTrigger?.kill();
        out.kill();
      };
    },
    ref,
  );

  return (
    <div
      ref={ref}
      className="absolute bottom-[calc(3.5rem_+_1rem)] right-[calc(5.5%_+_1rem)] text-[clamp(1rem,1.3vw,1.4rem)] text-white md:bottom-[calc(40%_+_1.25rem)] md:right-[calc(5.5%_+_1.25rem)]"
    >
      <ScrollCue data-hero-scroll label={t("scroll")} />
    </div>
  );
}
