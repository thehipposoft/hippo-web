import { EMAIL_RE, forwardToWordPress, str } from "@/lib/wordpress";

// Descubrimiento de marca (/brand-discovery) → CPT brand_discovery de WordPress
// (ver wordpress/hippo-brand-discovery.php en el repo del sitio anterior)
export async function POST(request: Request) {
  return forwardToWordPress(request, {
    endpointEnv: "WP_BRANDING_ENDPOINT",
    tag: "api/brand-discovery",
    isValid: (body) => {
      const contact = (body.contact ?? {}) as Record<string, unknown>;
      return body.form === "branding_discovery" && Boolean(str(contact.full_name)) && EMAIL_RE.test(str(contact.email));
    },
  });
}
