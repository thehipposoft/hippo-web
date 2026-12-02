import { gsap } from "gsap";
import { createScrollCueFloat } from "@/animations/scrollCue";
// ScrollTrigger se registra una sola vez, en lib/useGsap.ts

const MOTION = "(prefers-reduced-motion: no-preference)";

/**
 * Ficha del logofolio (<NewLogofolioComp />, /branding-design/[slug]):
 * - Entrada (automática, en secuencia): el título y "Atrás" caen girando, después el logo aparece
 *   con fade + scale y al final entra el cartel "scroll", que queda flotando.
 * - Scroll: la cabecera se achica (y el título con ella), el cartel "scroll" se desvanece y la
 *   leyenda aparece palabra por palabra al llegar.
 * Con prefers-reduced-motion: todo visible, sin entrada.
 * Debe llamarse dentro de un gsap.context() con scope en el componente. Devuelve la limpieza.
 */
export function createLogofolioSingle(root: HTMLElement): () => void {
  const head = root.querySelector("[data-logofolio-head]");
  const titles = root.querySelectorAll("[data-logofolio-title]");
  const logo = root.querySelector("[data-logofolio-logo]");
  const scrollCue = root.querySelector("[data-logofolio-scroll]");
  const scrollOut = root.querySelector("[data-logofolio-scroll-out]");
  const legend = root.querySelector("[data-logofolio-legend]");
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: reduce)", () => {
    gsap.set(scrollCue, { autoAlpha: 1 });
  });

  mm.add(MOTION, () => {
    // Entrada
    gsap
      .timeline({ delay: 1 })
      .from(titles, { autoAlpha: 0, y: "-120%", rotate: -12, duration: 1.2, ease: "back.out" })
      .from(logo, { autoAlpha: 0, y: 25, scale: 0.8, duration: 1, ease: "power2.out" }, "-=0.3")
      .fromTo(scrollCue, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" }, "+=0.1");
    createScrollCueFloat(scrollCue);

    // El cartel "scroll" se va al empezar a scrollear (en el envoltorio: la entrada anima el cartel)
    gsap.to(scrollOut, { autoAlpha: 0, scrollTrigger: { trigger: root, start: "20 top", end: "+=200", scrub: 1 } });

    // Título más chico al scrollear
    gsap.to(root.querySelector("[data-logofolio-heading]"), { fontSize: "2rem", scrollTrigger: { start: "0 top", end: "300 25%", scrub: 2 } });

    if (legend) {
      gsap.from(legend.querySelectorAll("[data-logofolio-reveal]"), {
        opacity: 0,
        y: 10,
        stagger: 0.1,
        scrollTrigger: { trigger: legend, start: "top top" },
      });
    }
  });

  // Cabecera más baja y translúcida al scrollear (desktop y mobile)
  mm.add("(min-width: 1200px)", () => {
    gsap.to(head, { minHeight: "4rem", backgroundColor: "#FFFFFF30", scrollTrigger: { start: "0 top", end: "300 25%", scrub: 2 } });
  });
  mm.add("(max-width: 600px)", () => {
    gsap.to(head, { minHeight: "8rem", backgroundColor: "#FFFFFF30", scrollTrigger: { start: "0 top", end: "300 25%", scrub: 2 } });
  });

  return () => mm.revert();
}
