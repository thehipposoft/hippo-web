import { gsap } from "gsap";

/**
 * Transición entre paneles de la tarjeta personal. La tarjeta sale/entra por el costado del panel
 * hacia el que se navega; los demás paneles hacen un fade + scale.
 */
export function teamCardTransition(opts: {
  from: HTMLElement;
  to: HTMLElement;
  fromIndex: number;
  toIndex: number;
  cardIndex: number;
}): gsap.core.Timeline {
  const { from, to, fromIndex, toIndex, cardIndex } = opts;
  const cardOffset = (index: number) => {
    const dir = index > cardIndex ? 1 : -1;
    return { xPercent: 130 * dir, rotate: 6 * dir, opacity: 0 };
  };

  const tl = gsap.timeline();
  const leavingCard = fromIndex === cardIndex;

  if (leavingCard) {
    tl.to(from, { ...cardOffset(toIndex), duration: 0.55, ease: "power2.in" });
  } else {
    tl.to(from, { scale: 0.85, opacity: 0, duration: 0.35, ease: "power2.in" });
  }

  if (toIndex === cardIndex) {
    tl.fromTo(
      to,
      cardOffset(fromIndex),
      { xPercent: 0, rotate: 0, opacity: 1, duration: 0.5, ease: "power2.out" },
      "-=0.15",
    );
  } else {
    tl.fromTo(
      to,
      { scale: 0.85, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.6)" },
      leavingCard ? "-=0.3" : "-=0.15",
    );
  }

  return tl;
}
