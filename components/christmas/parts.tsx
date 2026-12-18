// Piezas de los adornos navideños, en unidades del viewBox de cada esquina.
// Los degradados son compartidos: se definen una vez en <ChristmasDefs />.

export const GRADIENT = {
  red: "url(#xmas-red)",
  gold: "url(#xmas-gold)",
  green: "url(#xmas-green)",
  glow: "url(#xmas-glow)",
  glowRed: "url(#xmas-glow-red)",
} as const;

export function ChristmasDefs() {
  return (
    <svg aria-hidden className="absolute size-0">
      <defs>
        <radialGradient id="xmas-red" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ff7a6e" />
          <stop offset="45%" stopColor="#d01a22" />
          <stop offset="100%" stopColor="#6e080d" />
        </radialGradient>
        <radialGradient id="xmas-gold" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#fff4c7" />
          <stop offset="45%" stopColor="#dcae45" />
          <stop offset="100%" stopColor="#7d5812" />
        </radialGradient>
        <radialGradient id="xmas-glow">
          <stop offset="0%" stopColor="#fff3b0" stopOpacity={0.95} />
          <stop offset="35%" stopColor="#ffc94a" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#ff9d1c" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="xmas-glow-red">
          <stop offset="0%" stopColor="#ffd0c8" stopOpacity={0.95} />
          <stop offset="35%" stopColor="#ff3b30" stopOpacity={0.6} />
          <stop offset="100%" stopColor="#c8101a" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="xmas-green" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2f8545" />
          <stop offset="100%" stopColor="#123f25" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Bolita: roja o dorada, con brillo y tapita. `swirl` le dibuja el espiral dorado de la corona */
export function Bauble({
  x,
  y,
  r,
  color = "red",
  swirl = false,
  cap = true,
}: {
  x: number;
  y: number;
  r: number;
  color?: "red" | "gold";
  swirl?: boolean;
  cap?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {cap && <rect x={-r * 0.25} y={-r - r * 0.28} width={r * 0.5} height={r * 0.34} rx={r * 0.08} fill={GRADIENT.gold} />}
      <circle r={r} fill={GRADIENT[color]} />
      {swirl && (
        <path
          d={`M${-r * 0.55} ${r * 0.1}c0 ${-r * 0.5} ${r * 0.8} ${-r * 0.55} ${r * 0.8} ${-r * 0.05}s${-r * 0.55} ${r * 0.45} ${-r * 0.5} ${r * 0.05}`}
          fill="none"
          stroke="#f3d98a"
          strokeWidth={r * 0.1}
          strokeLinecap="round"
        />
      )}
      <ellipse cx={-r * 0.35} cy={-r * 0.4} rx={r * 0.28} ry={r * 0.16} transform={`rotate(-35 ${-r * 0.35} ${-r * 0.4})`} fill="#fff" opacity={0.55} />
    </g>
  );
}

/** Racimo de bayas rojas */
export function Berries({ x, y, rotate = 0 }: { x: number; y: number; rotate?: number }) {
  const dots = [
    [0, 0],
    [3.6, -1.6],
    [1.4, 3.4],
    [-3, 2],
  ];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      {dots.map(([dx, dy], i) => (
        <g key={i}>
          <circle cx={dx} cy={dy} r={2.1} fill="#c3121b" />
          <circle cx={dx - 0.6} cy={dy - 0.7} r={0.6} fill="#fff" opacity={0.6} />
        </g>
      ))}
    </g>
  );
}

/** Piña: escamas en filas, orientada según `rotate` */
export function Pinecone({ x, y, rotate = 0, size = 1 }: { x: number; y: number; rotate?: number; size?: number }) {
  const rows = [-7, -3.5, 0, 3.5, 7];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${size})`}>
      <ellipse rx={6.5} ry={10} fill="#5a3518" />
      {rows.map((ry, i) => {
        const w = 6 - Math.abs(ry) * 0.45;
        return (
          <path
            key={i}
            d={`M${-w} ${ry}q${w / 2} 3 ${w} 0q${w / 2} 3 ${w} 0`}
            fill="none"
            stroke="#a8743f"
            strokeWidth={1.1}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
}

/** Ramita dorada: tallo con hojitas alternadas */
export function GoldSprig({ x, y, rotate = 0, length = 18 }: { x: number; y: number; rotate?: number; length?: number }) {
  const leaves = [0.25, 0.45, 0.65, 0.85];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <path d={`M0 0L${length} 0`} stroke="#c9a14a" strokeWidth={0.9} strokeLinecap="round" />
      {leaves.map((t, i) => (
        <ellipse
          key={i}
          cx={length * t}
          cy={i % 2 ? 2.2 : -2.2}
          rx={3.2}
          ry={1.2}
          transform={`rotate(${i % 2 ? 30 : -30} ${length * t} ${i % 2 ? 2.2 : -2.2})`}
          fill={GRADIENT.gold}
        />
      ))}
      <ellipse cx={length + 2} cy={0} rx={3} ry={1.3} fill={GRADIENT.gold} />
    </g>
  );
}

/** Moño rojo con cintas */
export function Bow({ x, y, rotate = 0, size = 1 }: { x: number; y: number; rotate?: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${size})`}>
      <path d="M-1 2L-7 16L-3 14L-1 18Z" fill="#a50f17" />
      <path d="M1 2L7 16L3 14L1 18Z" fill="#a50f17" />
      <path d="M0 0C-6 -10 -16 -8 -14 0C-16 8 -6 10 0 0Z" fill={GRADIENT.red} />
      <path d="M0 0C6 -10 16 -8 14 0C16 8 6 10 0 0Z" fill={GRADIENT.red} />
      <circle r={3.2} fill="#b3121b" />
    </g>
  );
}

/** Campana dorada con badajo y moñito */
export function Bell({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <circle cx={0} cy={17} r={2.6} fill="#7d5812" />
      <path d="M0 0C-7 0 -8 6 -8 10C-8 14 -10 15 -11 17H11C10 15 8 14 8 10C8 6 7 0 0 0Z" fill={GRADIENT.gold} />
      <path d="M-5 5C-4 3 -2 2 0 2" stroke="#fff" strokeWidth={1} strokeLinecap="round" opacity={0.6} fill="none" />
      <Bow x={0} y={-1} size={0.45} />
    </g>
  );
}

/** Estrella dorada de cinco puntas */
export function Star({ x, y, r = 8 }: { x: number; y: number; r?: number }) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(Math.cos(a) * rr).toFixed(2)},${(Math.sin(a) * rr).toFixed(2)}`;
  }).join(" ");
  return (
    <g transform={`translate(${x} ${y})`}>
      <polygon points={points} fill={GRADIENT.gold} stroke="#9b7420" strokeWidth={0.6} strokeLinejoin="round" />
    </g>
  );
}

/** Regalo: caja con tapa, cintas cruzadas y moño */
export function Gift({
  x,
  y,
  w,
  h,
  box,
  ribbon,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  /** relleno de la caja */
  box: string;
  /** color de la cinta */
  ribbon: string;
}) {
  const lid = h * 0.22;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={0} y={lid} width={w} height={h - lid} fill={box} />
      <rect x={-2} y={0} width={w + 4} height={lid} rx={1} fill={box} />
      <rect x={-2} y={lid - 1} width={w + 4} height={1.5} fill="#000" opacity={0.18} />
      <rect x={w / 2 - 2.5} y={0} width={5} height={h} fill={ribbon} />
      <rect x={0} y={lid + (h - lid) / 2 - 2} width={w} height={4} fill={ribbon} />
      <g transform={`translate(${w / 2} 0)`}>
        <path d="M0 0C-5 -9 -13 -7 -11 0Z" fill={ribbon} />
        <path d="M0 0C5 -9 13 -7 11 0Z" fill={ribbon} />
        <circle r={2.4} fill={ribbon} />
      </g>
    </g>
  );
}

/** Lucecita de la guirnalda (cálida o roja): halo + foquito. Titila desde animations/christmas.ts */
export function Light({ x, y, color = "warm" }: { x: number; y: number; color?: "warm" | "red" }) {
  const red = color === "red";
  return (
    <g data-xmas-light>
      <circle data-xmas-light-glow cx={x} cy={y} r={10} fill={red ? GRADIENT.glowRed : GRADIENT.glow} />
      <circle cx={x} cy={y} r={2.3} fill={red ? "#ff8a80" : "#fffbe6"} />
    </g>
  );
}
