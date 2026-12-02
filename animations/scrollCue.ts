import { gsap } from "gsap";

/**
 * Flotación del cartel "scroll" (<ScrollCue />): sube y baja en loop.
 * Debe llamarse dentro de un gsap.context(). Respetar prefers-reduced-motion desde quien lo llama.
 */
export function createScrollCueFloat(cue: Element | null): gsap.core.Tween | null {
  const float = cue?.querySelector("[data-scroll-cue-float]");
  if (!float) return null;
  return gsap.to(float, { y: -8, duration: 1.3, ease: "sine.inOut", repeat: -1, yoyo: true });
}

/**
 * Entrada del cartel "scroll" (<ScrollCue />): sube con fade después de `delay` y queda flotando.
 * Con prefers-reduced-motion solo aparece. Debe llamarse dentro de un gsap.context(). Devuelve la limpieza.
 */
export function createScrollCueEnter(cue: Element | null, delay: number): () => void {
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: reduce)", () => {
    gsap.set(cue, { autoAlpha: 1 });
  });
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    gsap.fromTo(cue, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out", delay });
    createScrollCueFloat(cue);
  });
  return () => mm.revert();
}

/**
 * Salida del cartel "scroll" con el scroll (scrubbed): se desvanece de a poco en el primer tramo.
 * Va sobre un envoltorio del cartel (la entrada anima el cartel en sí). Debe llamarse dentro de un gsap.context().
 */
export function createScrollCueScrollOut(wrap: Element, trigger: Element): gsap.core.Tween {
  return gsap.to(wrap, {
    autoAlpha: 0,
    ease: "none",
    scrollTrigger: { trigger, start: "top top", end: () => `+=${window.innerHeight * 0.35}`, scrub: true, invalidateOnRefresh: true },
  });
}
