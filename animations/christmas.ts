import { gsap } from "gsap";

type GarlandHit = { radius: number; band: number; viewBoxWidth: number };

/**
 * Adornos navideños (<ChristmasDecorations />):
 * - Entrada: las guirnaldas bajan desde arriba de la pantalla y los arbustos suben desde abajo.
 * - Los colgantes se hamacan suave, cada uno a su ritmo, desde su punto de enganche.
 * - Las lucecitas de la guirnalda titilan a destiempo.
 * - Hover: cada esquina se sacude al entrar el puntero. Los adornos no reciben eventos (para no
 *   tapar clicks), así que se compara la posición del puntero: en las guirnaldas, contra la franja
 *   de la corona; en los arbustos, contra su recuadro.
 * - Nevada sutil: copos chicos y semitransparentes que caen lento con un vaivén lateral.
 * Con prefers-reduced-motion: adornos quietos, luces prendidas y sin nieve.
 * Debe llamarse dentro de un gsap.context(). Devuelve la limpieza.
 */
export function createChristmasDecorations(root: HTMLElement, garland: GarlandHit): () => void {
  const top = root.querySelectorAll("[data-xmas-top]");
  const bottom = root.querySelectorAll("[data-xmas-bottom]");
  const hangers = gsap.utils.toArray<SVGGElement>(root.querySelectorAll("[data-xmas-hanger]"));
  const glows = gsap.utils.toArray<SVGCircleElement>(root.querySelectorAll("[data-xmas-light-glow]"));
  const flakes = gsap.utils.toArray<HTMLElement>(root.querySelectorAll("[data-xmas-flake]"));
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: reduce)", () => {
    gsap.set([...top, ...bottom], { autoAlpha: 1 });
  });

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    gsap
      .timeline({ delay: 0.6, defaults: { duration: 1.4, ease: "elastic.out(1, 0.6)" } })
      .fromTo(top, { autoAlpha: 0, yPercent: -40 }, { autoAlpha: 1, yPercent: 0, stagger: 0.15 })
      .fromTo(bottom, { autoAlpha: 0, yPercent: 50 }, { autoAlpha: 1, yPercent: 0, stagger: 0.15, ease: "back.out(1.6)", duration: 1 }, 0.3);

    hangers.forEach((hanger, i) => {
      gsap.fromTo(
        hanger,
        { rotation: -4 },
        {
          rotation: 4,
          svgOrigin: hanger.dataset.origin,
          duration: 2 + (i % 3) * 0.45,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
          delay: (i % 3) * 0.3,
        },
      );
    });

    // Luces: cada halo baja y sube a su ritmo; algunas "parpadean" más rápido
    glows.forEach((glow) => {
      gsap.fromTo(
        glow,
        { opacity: 1, scale: 1, transformOrigin: "50% 50%" },
        {
          opacity: gsap.utils.random(0.15, 0.4),
          scale: 0.6,
          duration: gsap.utils.random(0.5, 1.6),
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
          delay: gsap.utils.random(0, 1.5),
        },
      );
    });

    // Hover: se sacude al entrar el puntero (no de nuevo hasta que sale)
    const corners = gsap.utils.toArray<HTMLElement>(root.querySelectorAll("[data-xmas-top], [data-xmas-bottom]")).map(
      (wrap) => ({
        wrap,
        shake: wrap.querySelector<HTMLElement>("[data-xmas-shake]")!,
        top: wrap.hasAttribute("data-xmas-top"),
        right: wrap.querySelector<HTMLElement>("[data-xmas-shake]")?.dataset.side === "right",
        inside: false,
      }),
    );

    const isOver = (c: (typeof corners)[number], x: number, y: number) => {
      const r = c.wrap.getBoundingClientRect();
      if (x < r.left || x > r.right || y < r.top || y > r.bottom) return false;
      if (!c.top) return true;
      // Distancia a la esquina de la pantalla (centro de la corona), en unidades del viewBox
      const scale = r.width / garland.viewBoxWidth;
      const d = Math.hypot(c.right ? r.right - x : x - r.left, y - r.top) / scale;
      return Math.abs(d - garland.radius) <= garland.band;
    };

    const shake = (c: (typeof corners)[number]) => {
      if (c.top) {
        // La guirnalda se balancea desde la esquina de la que cuelga
        gsap.fromTo(
          c.shake,
          { rotation: c.right ? -5 : 5 },
          { rotation: 0, duration: 1.6, ease: "elastic.out(1.2, 0.2)", transformOrigin: c.right ? "100% 0%" : "0% 0%", overwrite: true },
        );
      } else {
        // El arbusto se sacude desde la base
        gsap.to(c.shake, {
          keyframes: { rotation: [0, -3, 3, -2, 1.5, 0], scaleY: [1, 0.94, 1.03, 0.98, 1, 1] },
          duration: 0.8,
          ease: "power1.out",
          transformOrigin: "50% 100%",
          overwrite: true,
        });
      }
    };

    const onPointer = (e: PointerEvent) => {
      corners.forEach((c) => {
        const over = isOver(c, e.clientX, e.clientY);
        if (over && !c.inside) shake(c);
        c.inside = over;
      });
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });

    // Nieve: cada copo cae de arriba abajo en loop; arranca en un punto al azar de su caída
    // para que la pantalla no empiece vacía
    flakes.forEach((flake) => {
      gsap.set(flake, {
        left: `${gsap.utils.random(0, 100)}%`,
        scale: gsap.utils.random(0.4, 1.2),
        autoAlpha: gsap.utils.random(0.35, 0.8),
      });
      gsap
        .fromTo(flake, { top: "-2%" }, { top: "102%", duration: gsap.utils.random(12, 22), ease: "none", repeat: -1 })
        .progress(Math.random());
      gsap.fromTo(
        flake,
        { x: -gsap.utils.random(6, 18) },
        { x: gsap.utils.random(6, 18), duration: gsap.utils.random(2.5, 4.5), ease: "sine.inOut", repeat: -1, yoyo: true },
      );
    });

    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
    };
  });

  return () => mm.revert();
}
