import type { SVGProps } from "react";

/**
 * Gorro de Papá Noel para el hipopótamo del centro del inicio (public/assets/images/hippo-small.svg).
 * Está dibujado en las mismas coordenadas que ese SVG (viewBox 0 0 49 46): superpuesto con el
 * mismo tamaño, cae entre las orejas. La punta se dobla hacia atrás (el hocico mira a la derecha)
 * y sale por arriba y a la izquierda del dibujo, por eso `overflow-visible`.
 */
export default function SantaHat({ className = "", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 49 46" aria-hidden className={`overflow-visible ${className}`} {...props}>
      <defs>
        <linearGradient id="santa-hat-red" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ef3b36" />
          <stop offset="100%" stopColor="#a50f1a" />
        </linearGradient>
      </defs>
      <g stroke="#283750" strokeWidth={0.8} strokeLinejoin="round" strokeLinecap="round">
        {/* Cuerpo del gorro con la punta caída hacia atrás */}
        <path
          d="M6 9.5C7.5 2 11 -3 15.5 -5.5C11 -5.5 5.5 -5 1.5 -2.5C6 -9.5 16.5 -12.5 23.5 -8C28.5 -4.5 30.5 0.5 30.5 5Z"
          fill="url(#santa-hat-red)"
        />
        {/* Pliegue */}
        <path d="M15.5 -5.5C18 -4 20 -1 20.5 3" fill="none" strokeWidth={0.6} opacity={0.6} />
        {/* Borde de piel */}
        <path d="M4.5 10.8Q17 4.2 31.8 5.6" fill="none" stroke="#283750" strokeWidth={5.2} />
        <path d="M4.5 10.8Q17 4.2 31.8 5.6" fill="none" stroke="#f6f2ea" strokeWidth={3.6} />
        {/* Pompón */}
        <circle cx={1.2} cy={-2.4} r={2.8} fill="#f6f2ea" />
      </g>
    </svg>
  );
}
