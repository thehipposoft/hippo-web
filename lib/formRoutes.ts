// Rutas de los formularios para clientes (fuera de las secciones). Archivo liviano: lo usan
// proxy.ts, el sitemap y los componentes sin cargar nada más.

/** Onboarding de proyecto: intro + formulario de descubrimiento */
export const ONBOARDING_PATH = "/onboarding";
export const ONBOARDING_FORM_PATH = "/onboarding/form";

/** Descubrimiento de marca (se comparte por link con clientes de branding; noindex) */
export const BRAND_DISCOVERY_PATH = "/brand-discovery";

/** Rutas fijas válidas, sin locale ni barra inicial (p. ej. "onboarding/form") */
export const FORM_PATHS: readonly string[] = [ONBOARDING_PATH, ONBOARDING_FORM_PATH, BRAND_DISCOVERY_PATH].map((p) =>
  p.slice(1),
);
