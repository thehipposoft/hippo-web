"use client";

import { useCallback, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useWizardDraft } from "@/components/forms/useWizardDraft";
import WizardShell from "@/components/forms/WizardShell";
import { EMAIL_RE, INITIAL_DATA, STORAGE_KEY, buildPayload } from "./data";
import {
  StepCompany,
  StepCompetition,
  StepFontStyle,
  StepIdealClients,
  StepIntro,
  StepLogoStyle,
  StepPersonality,
  StepValuesBeliefs,
  StepValuesPriority,
  type Update,
} from "./steps";

const TOTAL_STEPS = 9;
// Los pasos con grillas de imágenes / buckets usan una columna más ancha
const WIDE_STEPS = new Set([7, 8, 9]);

type IntroErrors = Partial<Record<"full_name" | "email", string>>;

/** /brand-discovery · descubrimiento de marca para clientes de branding (link privado) */
export default function BrandDiscoveryWizard() {
  const t = useTranslations("BrandingForm");
  const locale = useLocale();
  const { ready, step, setStep, data, setData, clear } = useWizardDraft(STORAGE_KEY, INITIAL_DATA, TOTAL_STEPS);
  const [errors, setErrors] = useState<IntroErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [sendError, setSendError] = useState("");

  const update: Update = useCallback(
    (key, value) => {
      setData((prev) => ({ ...prev, [key]: value }));
      if (key === "full_name" || key === "email") setErrors((e) => ({ ...e, [key]: undefined }));
    },
    [setData],
  );

  const validateIntro = (): boolean => {
    const next: IntroErrors = {};
    if (!data.full_name.trim()) next.full_name = t("field_required");
    if (!data.email.trim()) next.email = t("field_required");
    else if (!EMAIL_RE.test(data.email.trim())) next.email = t("field_email_invalid");
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const next = () => {
    if (step === 1 && !validateIntro()) return;
    setStep((s) => Math.min(s + 1, TOTAL_STEPS));
  };
  const prev = () => setStep((s) => Math.max(s - 1, 1));

  const submit = async () => {
    if (!validateIntro()) return setStep(1);
    setSubmitting(true);
    setSendError("");
    try {
      const res = await fetch("/api/brand-discovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload(data, locale)),
      });
      const json = (await res.json().catch(() => ({}))) as { success?: boolean };
      if (!res.ok || !json.success) throw new Error("send failed");
      clear();
      setSubmitted(true);
    } catch {
      setSendError(t("error_send"));
    } finally {
      setSubmitting(false);
    }
  };

  const stepProps = { data, update, eyebrow: t("step_of", { step, total: TOTAL_STEPS }) };

  const renderStep = () => {
    switch (step) {
      case 1: return <StepIntro {...stepProps} errors={errors} />;
      case 2: return <StepCompany {...stepProps} />;
      case 3: return <StepValuesBeliefs {...stepProps} />;
      case 4: return <StepIdealClients {...stepProps} />;
      case 5: return <StepPersonality {...stepProps} />;
      case 6: return <StepCompetition {...stepProps} />;
      case 7: return <StepValuesPriority {...stepProps} />;
      case 8: return <StepLogoStyle {...stepProps} />;
      case 9: return <StepFontStyle {...stepProps} />;
    }
  };

  return (
    <WizardShell
      step={step}
      total={TOTAL_STEPS}
      wide={WIDE_STEPS.has(step)}
      ready={ready}
      progressLabel={t("progress", { step, total: TOTAL_STEPS })}
      labels={{ back: t("nav_back"), next: t("nav_next"), send: t("nav_send"), sending: t("nav_sending") }}
      onPrev={prev}
      onNext={next}
      onSubmit={submit}
      submitting={submitting}
      error={sendError}
      success={submitted ? { title: t("success_title"), body: t("success_body"), backHome: t("back_to_home") } : null}
    >
      {renderStep()}
    </WizardShell>
  );
}
