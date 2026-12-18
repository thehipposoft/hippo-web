"use client";

import { useRef } from "react";
import { createChristmasDecorations } from "@/animations/christmas";
import { useChristmasSeason } from "@/lib/christmas";
import { useGsap } from "@/lib/useGsap";
import { BushCorner, GARLAND_HIT, GarlandCorner } from "./Corners";
import { ChristmasDefs } from "./parts";

const FLAKES = 75;

const TOP = "invisible absolute w-[clamp(8rem,14vw,15rem)]";
const BOTTOM = "invisible absolute w-[clamp(9rem,15vw,17rem)] leading-none";
const TOP_SHADOW = "block w-full drop-shadow-[0_4px_6px_rgba(0,0,0,0.25)]";
const BOTTOM_SHADOW = "block w-full drop-shadow-[0_-2px_6px_rgba(0,0,0,0.2)]";

/**
 * Adornos navideños en las cuatro esquinas del viewport, hasta fin de mes (lib/christmas.ts):
 * arriba un cuarto de corona "colgando" (con lucecitas y colgantes que se hamacan), abajo arbustos con
 * regalos, y una nevada sutil de fondo.
 * Al pasar el mouse por encima se sacuden. Decorativos: no reciben clicks (el hover se detecta
 * con la posición del puntero, ver animations/christmas.ts). Van por encima de todo, incluida la capa de la transición
 * recuadro → sección (z-70, lib/useTileTransition.tsx): si no, esa capa los tapaba y reaparecían
 * de golpe al terminar.
 * La fecha se mira en el cliente (las páginas son estáticas): en el servidor no se renderiza nada.
 */
export default function ChristmasDecorations() {
  if (!useChristmasSeason()) return null;
  return <Decorations />;
}

function Decorations() {
  const rootRef = useRef<HTMLDivElement>(null);
  useGsap((root) => createChristmasDecorations(root, GARLAND_HIT), rootRef);

  return (
    <div ref={rootRef} aria-hidden className="pointer-events-none fixed inset-0 z-[75] overflow-hidden">
      <ChristmasDefs />
      {/* Copos: posición, tamaño y caída los define animations/christmas.ts. Con sombra para verse sobre blanco */}
      {Array.from({ length: FLAKES }, (_, i) => (
        <span
          key={i}
          data-xmas-flake
          className="invisible absolute left-0 top-0 size-1.5 rounded-full bg-white shadow-[0_0_3px_rgba(0,0,0,0.2)]"
        />
      ))}
      {/* GSAP anima los envoltorios (sobre el <svg> raíz los porcentajes no se calculan bien) */}
      {/* data-xmas-shake: capa que se sacude con el hover (data-side: esquina, para el punto de giro) */}
      <div data-xmas-top className={`left-0 top-0 ${TOP}`}>
        <div data-xmas-shake data-side="left">
          <GarlandCorner className={TOP_SHADOW} />
        </div>
      </div>
      <div data-xmas-top className={`right-0 top-0 ${TOP}`}>
        <div data-xmas-shake data-side="right">
          <GarlandCorner className={`-scale-x-100 ${TOP_SHADOW}`} />
        </div>
      </div>
      <div data-xmas-bottom className={`bottom-0 left-0 ${BOTTOM}`}>
        <div data-xmas-shake data-side="left">
          <BushCorner className={BOTTOM_SHADOW} />
        </div>
      </div>
      <div data-xmas-bottom className={`bottom-0 right-0 ${BOTTOM}`}>
        <div data-xmas-shake data-side="right">
          <BushCorner variant="stack" className={`-scale-x-100 ${BOTTOM_SHADOW}`} />
        </div>
      </div>
    </div>
  );
}
