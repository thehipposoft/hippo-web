import { seededRandom } from "@/lib/christmas";

// Agujas de pino: muchos trazos cortos, agrupados por color en un solo <path> cada uno
// (5 paths en vez de cientos de elementos).
export const NEEDLE_COLORS = ["#0f3d24", "#1a5a32", "#22703c", "#2f8545", "#4a9a52"] as const;

const DEG = Math.PI / 180;
const r1 = (n: number) => Math.round(n * 10) / 10;

type NeedlePaths = string[];

function emptyPaths(): string[][] {
  return NEEDLE_COLORS.map(() => []);
}

function segment(x: number, y: number, angle: number, length: number) {
  const dx = Math.cos(angle) * length;
  const dy = Math.sin(angle) * length;
  return `M${r1(x - dx * 0.35)} ${r1(y - dy * 0.35)}l${r1(dx)} ${r1(dy)}`;
}

/** Color con sesgo: más oscuras abajo de todo (`depth` 0) y más claras arriba (`depth` 1) */
function colorIndex(rand: () => number, depth: number) {
  const base = depth * (NEEDLE_COLORS.length - 1);
  const i = Math.round(base + (rand() - 0.5) * 2.4);
  return Math.min(NEEDLE_COLORS.length - 1, Math.max(0, i));
}

/**
 * Arco de guirnalda con centro en (0, 0): de `from` a `to` grados (0° = derecha, 90° = abajo).
 */
export function garlandNeedles({
  seed,
  radius,
  thickness,
  from,
  to,
  count,
}: {
  seed: number;
  radius: number;
  thickness: number;
  from: number;
  to: number;
  count: number;
}): NeedlePaths {
  const rand = seededRandom(seed);
  const paths = emptyPaths();
  for (let i = 0; i < count; i++) {
    const depth = i / count; // las primeras quedan abajo (oscuras), las últimas arriba (claras)
    const a = (from + rand() * (to - from)) * DEG;
    const off = (rand() + rand() - 1) * (thickness / 2);
    const x = Math.cos(a) * (radius + off);
    const y = Math.sin(a) * (radius + off);
    const tangent = a + Math.PI / 2 + (rand() < 0.5 ? Math.PI : 0);
    const dir = tangent + (rand() - 0.5) * 130 * DEG;
    paths[colorIndex(rand, depth)].push(segment(x, y, dir, 6 + rand() * 6));
  }
  return paths.map((p) => p.join(""));
}

/**
 * Arbusto: media elipse apoyada en el borde inferior (base en `cy`), agujas apuntando hacia afuera.
 */
export function bushNeedles({
  seed,
  cx,
  cy,
  rx,
  ry,
  count,
}: {
  seed: number;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  count: number;
}): NeedlePaths {
  const rand = seededRandom(seed);
  const paths = emptyPaths();
  let placed = 0;
  while (placed < count) {
    const u = rand() * 2 - 1;
    const v = rand();
    if (u * u + v * v > 1) continue;
    const depth = placed / count;
    placed++;
    const x = cx + u * rx;
    const y = cy - v * ry;
    const out = Math.atan2(y - (cy + ry * 0.35), x - cx);
    const dir = out + (rand() - 0.5) * 110 * DEG;
    paths[colorIndex(rand, depth)].push(segment(x, y, dir, 6 + rand() * 5));
  }
  return paths.map((p) => p.join(""));
}

export function Needles({ paths }: { paths: NeedlePaths }) {
  return (
    <g fill="none" strokeLinecap="round" strokeWidth={1.7}>
      {paths.map((d, i) => (
        <path key={i} d={d} stroke={NEEDLE_COLORS[i]} />
      ))}
    </g>
  );
}

/** Punto sobre un arco con centro en (0, 0) */
export function onArc(angle: number, radius: number) {
  return { x: Math.cos(angle * DEG) * radius, y: Math.sin(angle * DEG) * radius };
}
