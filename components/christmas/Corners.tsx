import type { ReactNode, SVGProps } from "react";
import { Bauble, Bell, Berries, Bow, Gift, GoldSprig, GRADIENT, Light, Pinecone, Star } from "./parts";
import { bushNeedles, garlandNeedles, Needles, onArc } from "./needles";

// ── Guirnalda de las esquinas superiores ───────────────────────────────────────────────────────
// Corona con centro en la esquina del viewport (0, 0): solo se ve su cuarto inferior derecho.
// La de la derecha es la misma espejada.
const RING = 106;
const garland = garlandNeedles({ seed: 7, radius: RING, thickness: 34, from: -8, to: 98, count: 1600 });

type Hanger = { angle: number; length: number; item: (x: number, y: number) => ReactNode };

// Colgantes: cuelgan del medio de la guirnalda (se dibujan antes, así el hilo sale de abajo)
const HANGERS: Hanger[] = [
  { angle: 22, length: 64, item: (x, y) => <Bauble x={x} y={y + 9} r={9} color="red" swirl /> },
  { angle: 50, length: 44, item: (x, y) => <Bell x={x} y={y} size={0.95} /> },
  { angle: 77, length: 72, item: (x, y) => <Star x={x} y={y + 8} r={8.5} /> },
];

// Tira de lucecitas (cálidas y rojas alternadas): zigzaguea entre el borde de adentro y el de afuera de la guirnalda
const LIGHTS = Array.from({ length: 15 }, (_, i) => onArc(-2 + i * 7, RING + (i % 2 ? 11 : -11)));
const LIGHTS_WIRE = LIGHTS.reduce((d, p, i) => {
  if (i === 0) return `M${p.x} ${p.y}`;
  const mid = onArc(-2 + (i - 0.5) * 7, RING + (i % 2 ? -2 : 2));
  return `${d}Q${mid.x} ${mid.y} ${p.x} ${p.y}`;
}, "");

const ARC_ITEMS: ReactNode[] = [
  <GoldSprig key="s1" {...onArc(4, RING - 8)} rotate={70} length={16} />,
  <GoldSprig key="s2" {...onArc(30, RING + 10)} rotate={-20} length={17} />,
  <GoldSprig key="s3" {...onArc(68, RING - 12)} rotate={150} length={15} />,
  <GoldSprig key="s4" {...onArc(88, RING + 8)} rotate={30} length={16} />,
  <Pinecone key="p1" {...onArc(13, RING + 4)} rotate={100} size={0.95} />,
  <Pinecone key="p2" {...onArc(74, RING + 6)} rotate={160} size={0.9} />,
  <Berries key="b1" {...onArc(6, RING + 12)} />,
  <Berries key="b2" {...onArc(36, RING - 13)} rotate={40} />,
  <Berries key="b3" {...onArc(60, RING + 13)} rotate={-20} />,
  <Berries key="b4" {...onArc(84, RING - 10)} rotate={80} />,
  <Bauble key="g1" {...onArc(22, RING - 9)} r={6} color="gold" cap={false} />,
  <Bauble key="r1" {...onArc(28, RING + 3)} r={8.5} color="red" cap={false} />,
  <Bauble key="g2" {...onArc(58, RING - 2)} r={7} color="gold" cap={false} />,
  <Bauble key="r2" {...onArc(64, RING + 10)} r={8} color="red" swirl cap={false} />,
  <Bauble key="r3" {...onArc(86, RING)} r={9} color="red" cap={false} />,
  <Bauble key="g3" {...onArc(2, RING + 2)} r={7.5} color="gold" cap={false} />,
  <Bow key="bow" {...onArc(45, RING + 2)} rotate={-45} size={1.05} />,
];

/** Radio de la guirnalda y su grosor (con margen), en unidades del viewBox: el hover usa esa franja */
export const GARLAND_HIT = { radius: RING, band: 30, viewBoxWidth: 170 } as const;

export function GarlandCorner(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 170 210" aria-hidden {...props}>
      {HANGERS.map(({ angle, length, item }) => {
        const { x, y } = onArc(angle, RING);
        return (
          <g key={angle} data-xmas-hanger data-origin={`${x} ${y}`}>
            <path d={`M${x} ${y}V${y + length}`} stroke="#c9a14a" strokeWidth={0.9} />
            {item(x, y + length)}
          </g>
        );
      })}
      <Needles paths={garland} />
      <path d={LIGHTS_WIRE} fill="none" stroke="#0b2716" strokeWidth={0.7} />
      {ARC_ITEMS}
      {LIGHTS.map((p, i) => (
        <Light key={i} {...p} color={i % 2 ? "red" : "warm"} />
      ))}
    </svg>
  );
}

// ── Arbustos de las esquinas inferiores ────────────────────────────────────────────────────────
const bushBack = bushNeedles({ seed: 21, cx: 108, cy: 112, rx: 44, ry: 44, count: 600 });
const bushFront = bushNeedles({ seed: 11, cx: 62, cy: 112, rx: 66, ry: 64, count: 1400 });

const BUSH_ITEMS: ReactNode[] = [
  <Bauble key="r1" x={40} y={84} r={8} color="red" swirl cap={false} />,
  <Bauble key="g1" x={70} y={70} r={6.5} color="gold" cap={false} />,
  <Bauble key="r2" x={92} y={92} r={7} color="red" cap={false} />,
  <Bauble key="g2" x={20} y={100} r={6} color="gold" cap={false} />,
  <Bauble key="r3" x={112} y={86} r={5.5} color="red" cap={false} />,
  <Pinecone key="p1" x={58} y={96} rotate={20} size={0.85} />,
  <Berries key="b1" x={52} y={66} />,
  <Berries key="b2" x={84} y={78} rotate={60} />,
  <Berries key="b3" x={28} y={78} rotate={-30} />,
  <GoldSprig key="s1" x={60} y={62} rotate={-75} length={16} />,
  <GoldSprig key="s2" x={100} y={78} rotate={-35} length={14} />,
  <GoldSprig key="s3" x={14} y={88} rotate={-130} length={13} />,
];

/** Esquina inferior izquierda: arbusto + un regalo. La derecha (variant "stack") lleva dos regalos apilados. */
export function BushCorner({ variant = "single", ...props }: SVGProps<SVGSVGElement> & { variant?: "single" | "stack" }) {
  return (
    <svg viewBox="0 38 200 74" aria-hidden {...props}>
      <Needles paths={bushBack} />
      <Needles paths={bushFront} />
      {BUSH_ITEMS}
      {variant === "single" ? (
        <Gift x={140} y={78} w={38} h={34} box={GRADIENT.red} ribbon="#e2b84f" />
      ) : (
        <>
          <Gift x={136} y={80} w={44} h={32} box={GRADIENT.green} ribbon="#d01a22" />
          <Gift x={146} y={56} w={26} h={24} box={GRADIENT.gold} ribbon="#b3121b" />
        </>
      )}
    </svg>
  );
}
