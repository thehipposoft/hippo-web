import { useSyncExternalStore } from "react";

// Adornos navideños (components/christmas/): visibles hasta el fin de diciembre de 2026.
// Hora local del visitante: el 1/1 a las 00:00 dejan de aparecer.
export const CHRISTMAS_END = new Date(2027, 0, 1);

export function isChristmasSeason(now: Date = new Date()): boolean {
  return now < CHRISTMAS_END;
}

/** PRNG con semilla (mulberry32): las agujas salen iguales en cada render */
export function seededRandom(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const noop = () => () => {};

/**
 * true mientras duran las fiestas. Se mira en el cliente (las páginas son estáticas):
 * en el servidor y en la hidratación da false.
 */
export function useChristmasSeason(): boolean {
  return useSyncExternalStore(noop, isChristmasSeason, () => false);
}
