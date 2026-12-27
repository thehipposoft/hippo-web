import type { WrappedData } from "./types";

// Los datos de cada cliente NO están en el repo (es público): cada uno es una variable de entorno
// WRAPPED_CLIENT_<NOMBRE> con su JSON en una línea (formato: plantilla-cliente.json).
// - Local: en .env.local (ignorado por git).
// - Netlify: Site configuration → Environment variables, con scope "Builds".
// Se leen solo en el build (las páginas son estáticas); `npm run wrapped:env` arma la línea.
const PREFIX = "WRAPPED_CLIENT_";

function load(): WrappedData[] {
  return Object.entries(process.env)
    .filter(([key, value]) => key.startsWith(PREFIX) && value)
    .map(([key, value]) => {
      try {
        return JSON.parse(value as string) as WrappedData;
      } catch {
        throw new Error(`${key} no tiene un JSON válido`);
      }
    });
}

const CLIENTES = load();

export const getSlugs = () => CLIENTES.map((c) => c.slug);

/**
 * Para generateStaticParams. Con cacheComponents Next exige al menos una ruta: sin clientes
 * cargados (p. ej. un deploy sin las variables) se genera una de relleno que da 404, en vez de
 * romper el build de todo el sitio.
 */
export const getStaticParams = () => (CLIENTES.length ? getSlugs() : ["sin-clientes"]).map((slug) => ({ slug }));
export const getWrapped = (slug: string) => CLIENTES.find((c) => c.slug === slug);
