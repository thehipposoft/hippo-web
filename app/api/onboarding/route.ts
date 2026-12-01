import { EMAIL_RE, forwardToWordPress, str } from "@/lib/wordpress";

// Formulario de onboarding (/onboarding/form) → CPT survey de WordPress
export async function POST(request: Request) {
  return forwardToWordPress(request, {
    endpointEnv: "WP_SURVEY_ENDPOINT",
    tag: "api/onboarding",
    isValid: (body) =>
      Boolean(str(body.full_name) && str(body.company_name) && str(body.negocio_descripcion)) &&
      EMAIL_RE.test(str(body.email)),
  });
}
