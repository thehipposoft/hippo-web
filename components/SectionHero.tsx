import { Fragment } from "react";
import { useTranslations } from "next-intl";
import SectionHeroLines from "@/components/SectionHeroLines";
import SectionHeroScrollCue from "@/components/SectionHeroScrollCue";
import SectionMenu from "@/components/SectionMenu";
import type { Section } from "@/lib/sections";

type SectionHeroProps = {
  section: Section;
  /** Animación de entrada propia (las líneas se dibujan). false en la capa de transición. */
  intro?: boolean;
};

/**
 * Pantalla de entrada de cada sección. También se usa como capa de transición en <Start />
 * (ver animations/start/tileTransition.ts), así que su estado final tiene que coincidir
 * exactamente con esta maqueta.
 */
export default function SectionHero({ section, intro = true }: SectionHeroProps) {
  const t = useTranslations("Sections");
  // Renglones (cortes del texto) y palabras: en la transición desde el inicio cada palabra viaja
  // desde su lugar en el recuadro (ahí el título puede ir en un solo renglón)
  const lines = t(`${section.slug}.heroTitle`).split("\n");
  return (
    <div className="relative h-svh w-full overflow-hidden">
      <div data-hero-panel className="absolute inset-0 bg-brand-black">
        <SectionHeroLines intro={intro} />
      </div>

      {/* Mobile: centrado en el marco de líneas (30%–70%); desktop: entre el 30% y el 60% */}
      <div className="absolute left-[calc(5.5%_+_1.25rem)] top-[30%] flex h-[40%] items-center md:left-[7.5%] md:h-[30%]">
        <h1
          data-hero-title
          className="origin-top-left font-display text-[13vw] font-bold leading-[0.85] text-white md:text-[clamp(2.75rem,7.8vw,7.5rem)]"
        >
          {lines.map((line, i) => (
            <span key={i} className="block">
              {line.split(" ").map((word, j) => (
                <Fragment key={j}>
                  {j > 0 && " "}
                  <span data-hero-word className="inline-block origin-top-left">
                    {word}
                  </span>
                </Fragment>
              ))}
            </span>
          ))}
        </h1>
      </div>

      {/* En la capa de transición no va: aparece recién en la página */}
      {intro && <SectionHeroScrollCue />}

      <SectionMenu section={section} />
    </div>
  );
}
