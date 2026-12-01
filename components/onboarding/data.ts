// Formulario de onboarding de proyecto. Los nombres de campo son los que espera el endpoint
// `hippo/v1/survey` de WordPress; los textos viven en messages → OnboardingForm.

import type messages from "@/messages/es.json";

export const STORAGE_KEY = "hippo-onboarding-v1";

/** Claves de messages → OnboardingForm */
type MessageKey = keyof (typeof messages)["OnboardingForm"];

export interface OnboardingData {
  // 1 · Sobre vos
  company_name: string;
  full_name: string;
  role: string;
  email: string;
  phone: string;
  // 2 · Sobre el negocio (A)
  negocio_descripcion: string;
  negocio_objetivo: string;
  negocio_problema_cliente: string;
  negocio_solucion: string;
  publico_ideal: string;
  // 3 · Sobre el negocio (B)
  publico_actual: string;
  competencia_principales: string;
  competencia_diferencial: string;
  // 4 · Objetivos del proyecto
  project_type: string[];
  project_type_other: string;
  // 5 · Identidad de marca
  identidad_esencia: string;
  identidad_fortaleza: string;
  identidad_atributos: string;
  identidad_percepciones: string;
  // Alcance del proyecto: paso desactivado en el sitio anterior; se mandan vacíos para que
  // WordPress siga recibiendo las mismas claves.
  proposito_objetivo: string;
  proposito_secciones: string;
  servicios_principales: string;
  // 6 · Metas y expectativas
  metas_3anios: string;
  expectativas_agencia: string;
  expectativas_participacion: string;
  expectativas_restricciones: string;
  expectativas_resultado: string;
  info_extra: string;
}

export type TextKey = Exclude<keyof OnboardingData, "project_type">;

export const INITIAL_DATA: OnboardingData = {
  company_name: "",
  full_name: "",
  role: "",
  email: "",
  phone: "",
  negocio_descripcion: "",
  negocio_objetivo: "",
  negocio_problema_cliente: "",
  negocio_solucion: "",
  publico_ideal: "",
  publico_actual: "",
  competencia_principales: "",
  competencia_diferencial: "",
  project_type: [],
  project_type_other: "",
  identidad_esencia: "",
  identidad_fortaleza: "",
  identidad_atributos: "",
  identidad_percepciones: "",
  proposito_objetivo: "",
  proposito_secciones: "",
  servicios_principales: "",
  metas_3anios: "",
  expectativas_agencia: "",
  expectativas_participacion: "",
  expectativas_restricciones: "",
  expectativas_resultado: "",
  info_extra: "",
};

/** Valor enviado a WordPress → clave de traducción del label */
export const PROJECT_TYPES = [
  { value: "Branding", label: "step4_type_branding" },
  { value: "Rebranding", label: "step4_type_rebranding" },
  { value: "Website", label: "step4_type_website" },
  { value: "Improve automation in my business", label: "step4_type_automation" },
] as const;

type Field = { name: TextKey; label: MessageKey; required?: boolean; multiline?: boolean; type?: "email" | "tel"; autoComplete?: string };
type Step = { title: MessageKey; subtitle: MessageKey; fields: Field[]; projectTypes?: boolean };

/** Pasos en orden. `label`, `title` y `subtitle` son claves de OnboardingForm. */
export const STEPS: Step[] = [
  {
    title: "step1_title",
    subtitle: "step1_subtitle",
    fields: [
      { name: "full_name", label: "step1_full_name", required: true, autoComplete: "name" },
      { name: "company_name", label: "step1_company_name", required: true, autoComplete: "organization" },
      { name: "role", label: "step1_role", autoComplete: "organization-title" },
      { name: "email", label: "step1_email", required: true, type: "email", autoComplete: "email" },
      { name: "phone", label: "step1_phone", type: "tel", autoComplete: "tel" },
    ],
  },
  {
    title: "step2_title",
    subtitle: "step2_subtitle",
    fields: [
      { name: "negocio_descripcion", label: "step2_description", required: true },
      { name: "negocio_objetivo", label: "step2_goal" },
      { name: "negocio_problema_cliente", label: "step2_problem" },
      { name: "negocio_solucion", label: "step2_solution" },
      { name: "publico_ideal", label: "step2_ideal_client" },
    ],
  },
  {
    title: "step2_title",
    subtitle: "step2_subtitle",
    fields: [
      { name: "publico_actual", label: "step3_current_target" },
      { name: "competencia_principales", label: "step3_competitors" },
      { name: "competencia_diferencial", label: "step3_differentiator" },
    ],
  },
  {
    title: "step4_title",
    subtitle: "step4_subtitle",
    projectTypes: true,
    fields: [{ name: "project_type_other", label: "step4_other" }],
  },
  {
    title: "brand_title",
    subtitle: "brand_subtitle",
    fields: [
      { name: "identidad_esencia", label: "brand_essence", multiline: true },
      { name: "identidad_fortaleza", label: "brand_strength", multiline: true },
      { name: "identidad_atributos", label: "brand_attributes" },
      { name: "identidad_percepciones", label: "brand_perceptions", multiline: true },
    ],
  },
  {
    title: "step5_title",
    subtitle: "step5_subtitle",
    fields: [
      { name: "metas_3anios", label: "step5_goals3y", multiline: true },
      { name: "expectativas_agencia", label: "step5_agency_expectations", multiline: true },
      { name: "expectativas_participacion", label: "step5_involvement" },
      { name: "expectativas_restricciones", label: "step5_constraints", multiline: true },
      { name: "expectativas_resultado", label: "step5_result", multiline: true },
      { name: "info_extra", label: "step5_extra", multiline: true },
    ],
  },
];

/** Lo que se manda a /api/onboarding (y de ahí a WordPress), igual que en el sitio anterior */
export function buildPayload(data: OnboardingData) {
  const trimmed = Object.fromEntries(
    Object.entries(data).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v]),
  ) as OnboardingData;
  return {
    ...trimmed,
    project_type: trimmed.project_type.join(", "),
    client_name: trimmed.company_name || trimmed.full_name,
    client_email: trimmed.email,
  };
}
