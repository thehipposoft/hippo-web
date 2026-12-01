"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { CheckOption, StepHeader, TextField } from "@/components/forms/fields";
import { useWizardDraft } from "@/components/forms/useWizardDraft";
import WizardShell from "@/components/forms/WizardShell";
import { EMAIL_RE } from "@/lib/validation";
import { INITIAL_DATA, PROJECT_TYPES, STEPS, STORAGE_KEY, buildPayload, type TextKey } from "./data";

const TOTAL_STEPS = STEPS.length;

/** /onboarding/form · formulario de descubrimiento de proyecto, en pasos */
export default function OnboardingWizard() {
  const t = useTranslations("OnboardingForm");
  const { ready, step, setStep, data, setData, clear } = useWizardDraft(STORAGE_KEY, INITIAL_DATA, TOTAL_STEPS);
  const [showErrors, setShowErrors] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [sendError, setSendError] = useState("");

  const current = STEPS[step - 1];

  const fieldError = (name: TextKey, required?: boolean): string | undefined => {
    const value = data[name].trim();
    if (required && !value) return t("field_required");
    if (name === "email" && value && !EMAIL_RE.test(value)) return t("field_email_invalid");
    return undefined;
  };

  const stepIsValid = (index: number) => STEPS[index - 1].fields.every((f) => !fieldError(f.name, f.required));

  const next = () => {
    if (!stepIsValid(step)) return setShowErrors(true);
    setShowErrors(false);
    setStep((s) => Math.min(s + 1, TOTAL_STEPS));
  };

  const prev = () => {
    setShowErrors(false);
    setStep((s) => Math.max(s - 1, 1));
  };

  const submit = async () => {
    // Por si se restauró un borrador incompleto: volver al primer paso con errores
    const invalid = STEPS.findIndex((_, i) => !stepIsValid(i + 1));
    if (invalid !== -1) {
      setStep(invalid + 1);
      return setShowErrors(true);
    }
    setShowErrors(false);
    setSubmitting(true);
    setSendError("");
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload(data)),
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

  const toggleType = (value: string) =>
    setData((d) => ({
      ...d,
      project_type: d.project_type.includes(value) ? d.project_type.filter((v) => v !== value) : [...d.project_type, value],
    }));

  return (
    <WizardShell
      step={step}
      total={TOTAL_STEPS}
      ready={ready}
      progressLabel={t("progress", { pct: Math.round((step / TOTAL_STEPS) * 100) })}
      labels={{ back: t("nav_back"), next: t("nav_next"), send: t("nav_send"), sending: t("nav_sending") }}
      onPrev={prev}
      onNext={next}
      onSubmit={submit}
      submitting={submitting}
      error={sendError}
      success={submitted ? { title: t("success_title"), body: t("success_body"), backHome: t("back_to_home") } : null}
    >
      <div className="flex flex-col gap-10">
        <StepHeader eyebrow={t("step_of", { step, total: TOTAL_STEPS })} title={t(current.title)} subtitle={t(current.subtitle)} />

        <div className="flex flex-col gap-7">
          {current.projectTypes && (
            <fieldset className="flex flex-col gap-3">
              <legend className="mb-3 text-[15px] text-brand-darkblue">{t("step4_reason")}</legend>
              {PROJECT_TYPES.map(({ value, label }) => (
                <CheckOption
                  key={value}
                  label={t(label)}
                  checked={data.project_type.includes(value)}
                  onToggle={() => toggleType(value)}
                />
              ))}
            </fieldset>
          )}

          {current.fields.map((field) => (
            <TextField
              key={field.name}
              id={field.name}
              label={t(field.label)}
              value={data[field.name]}
              onChange={(value) => setData((d) => ({ ...d, [field.name]: value }))}
              type={field.type}
              multiline={field.multiline}
              rows={2}
              required={field.required}
              autoComplete={field.autoComplete}
              error={showErrors ? fieldError(field.name, field.required) : undefined}
            />
          ))}
        </div>
      </div>
    </WizardShell>
  );
}
