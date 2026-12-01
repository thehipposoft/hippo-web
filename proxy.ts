import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { LOGOFOLIO_SECTION, LOGOFOLIO_SLUGS } from "./lib/logofolioSlugs";
import { PORTFOLIO_SECTION, PORTFOLIO_SINGLE_SLUGS } from "./lib/portfolioSlugs";
import { SECTIONS } from "./lib/sections";
import { TEAM_SECTION, TEAM_SLUGS } from "./lib/team";

const intl = createMiddleware(routing);

const SECTION_SLUGS = new Set<string>(SECTIONS.map(({ slug }) => slug));
// Subpáginas válidas por sección
const SUBPAGES: Record<string, Set<string>> = {
  [LOGOFOLIO_SECTION]: new Set<string>(LOGOFOLIO_SLUGS),
  [PORTFOLIO_SECTION]: new Set<string>(PORTFOLIO_SINGLE_SLUGS),
  [TEAM_SECTION]: new Set<string>(TEAM_SLUGS),
};

/**
 * ¿La ruta (sin locale) existe? Con cacheComponents, un slug no listado se sirve con la página
 * estática genérica de la ruta y el notFound() llega después, con status 200. Validarlo acá
 * permite responder un 404 real.
 */
function isKnownPath(segments: string[]): boolean {
  if (segments.length === 0) return true;
  const [section, slug, ...rest] = segments;
  // /team no es una sección: solo existen las tarjetas /team/[member]
  if (section === TEAM_SECTION) return slug !== undefined && rest.length === 0 && SUBPAGES[TEAM_SECTION].has(slug);
  if (!SECTION_SLUGS.has(section)) return false;
  if (slug === undefined) return true;
  return rest.length === 0 && Boolean(SUBPAGES[section]?.has(slug));
}

export default function proxy(request: NextRequest) {
  const segments = request.nextUrl.pathname.split("/").filter(Boolean);
  const [first, ...afterLocale] = segments;
  const hasPrefix = (routing.locales as readonly string[]).includes(first);
  const locale = hasPrefix ? first : routing.defaultLocale;
  const path = hasPrefix ? afterLocale : segments;

  if (!isKnownPath(path)) {
    // Cae en app/[locale]/[...rest] (3 segmentos: no coincide con [section] ni [section]/[slug]) → 404
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}/_not-found/_/_`;
    return NextResponse.rewrite(url);
  }

  return intl(request);
}

export const config = {
  // Todo menos /api, /_next, /_vercel y archivos con extensión (favicon, imágenes, sitemap.xml…)
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
