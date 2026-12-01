"use client";

// Piezas reutilizables de los formularios por pasos (onboarding y brand discovery):
// inputs subrayados, acciones en darkblue y acentos en brand-blue.

import { useState, type ReactNode } from "react";
import Image from "next/image";

// ─── Encabezado de paso ──────────────────────────────────────────────────────

export function StepHeader({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  return (
    <header className="flex flex-col gap-2">
      {eyebrow && <span className="text-xs font-semibold uppercase text-brand-darkblue/60">{eyebrow}</span>}
      <h1 className="font-display text-[clamp(1.9rem,4vw,2.75rem)] font-bold leading-[1.1] text-brand-darkblue">{title}</h1>
      {subtitle && <p className="text-[15px] leading-relaxed text-brand-darkblue/70">{subtitle}</p>}
    </header>
  );
}

// ─── Input / textarea ────────────────────────────────────────────────────────

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "email" | "url" | "tel";
  multiline?: boolean;
  rows?: number;
  required?: boolean;
  error?: string;
  placeholder?: string;
  autoComplete?: string;
  hint?: string;
  /** Label solo para lectores de pantalla */
  hideLabel?: boolean;
}

export function TextField({
  id,
  label,
  value,
  onChange,
  type = "text",
  multiline,
  rows = 3,
  required,
  error,
  placeholder,
  autoComplete,
  hint,
  hideLabel,
}: TextFieldProps) {
  const border = error ? "border-red-500 focus:border-red-500" : "border-brand-blue/30 focus:border-brand-blue";
  const base = `w-full border-0 border-b-2 bg-transparent px-0 py-2 text-base text-brand-darkblue outline-none transition-colors duration-200 placeholder:text-brand-darkblue/40 ${border}`;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className={hideLabel ? "sr-only" : "text-[15px] text-brand-darkblue"}>
        {label}
        {required && (
          <span className="ml-0.5 text-red-500" aria-hidden>
            *
          </span>
        )}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-[13px] text-brand-darkblue/60">
          {hint}
        </p>
      )}
      {multiline ? (
        <textarea
          id={id}
          value={value}
          rows={rows}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={`${base} resize-none`}
        />
      ) : (
        <input
          id={id}
          type={type}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-required={required}
          aria-describedby={describedBy}
          className={base}
        />
      )}
      {error && (
        <p id={`${id}-error`} className="text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

// ─── Opción tipo checkbox (selección múltiple) ───────────────────────────────

export function CheckOption({ label, checked, onToggle }: { label: string; checked: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onToggle}
      className={`flex w-full cursor-pointer items-center justify-between rounded-lg border px-5 py-4 text-left text-[15px] text-brand-darkblue transition-colors duration-150 ${
        checked ? "border-brand-darkblue bg-brand-darkblue/5" : "border-brand-darkblue/15 bg-white hover:border-brand-darkblue/50"
      }`}
    >
      {label}
      <span
        className={`flex size-5 shrink-0 items-center justify-center rounded border transition-colors ${
          checked ? "border-brand-darkblue bg-brand-darkblue" : "border-brand-darkblue/30"
        }`}
      >
        {checked && (
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none" aria-hidden>
            <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
    </button>
  );
}

// ─── Progreso ────────────────────────────────────────────────────────────────

export function ProgressBar({ step, total, label }: { step: number; total: number; label: string }) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-3 md:flex-none">
      <progress
        value={step}
        max={total}
        aria-label={label}
        className="h-1.5 flex-1 appearance-none overflow-hidden rounded-full bg-brand-darkblue/10 md:w-48 md:flex-none [&::-moz-progress-bar]:bg-brand-blue [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-brand-blue [&::-webkit-progress-value]:transition-all [&::-webkit-progress-value]:duration-500"
      />
      <span className="whitespace-nowrap text-xs font-semibold uppercase text-brand-darkblue/60">{label}</span>
    </div>
  );
}

// ─── Escala bipolar (sliders de personalidad) ────────────────────────────────

interface ScaleRowProps {
  left: string;
  right: string;
  points: number;
  value?: number;
  onChange: (value: number | undefined) => void;
  pointLabel: (n: number) => string;
}

export function ScaleRow({ left, right, points, value, onChange, pointLabel }: ScaleRowProps) {
  return (
    <div
      role="radiogroup"
      aria-label={`${left} – ${right}`}
      className="flex flex-col gap-3 md:grid md:grid-cols-[160px_1fr_160px] md:items-center md:gap-5"
    >
      <div className="flex justify-between md:contents">
        <span className="text-sm font-medium text-brand-darkblue md:text-right md:text-[15px]">{left}</span>
        <span className="text-sm font-medium text-brand-darkblue md:order-last md:text-[15px]">{right}</span>
      </div>
      <div className="relative flex h-11 items-center justify-between">
        <div className="absolute left-2 right-2 top-1/2 h-0.5 -translate-y-1/2 bg-brand-darkblue/20" aria-hidden />
        {Array.from({ length: points }, (_, i) => i + 1).map((n) => {
          const selected = value === n;
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={pointLabel(n)}
              onClick={() => onChange(selected ? undefined : n)}
              className="relative z-10 flex h-11 w-9 cursor-pointer items-center justify-center"
            >
              <span
                className={`block rounded-full transition-all duration-150 ${
                  selected
                    ? "size-6 bg-brand-green ring-4 ring-brand-green/30"
                    : "size-3.5 border-2 border-brand-darkblue/40 bg-white hover:border-brand-darkblue"
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Imagen con fallback si falta el archivo ─────────────────────────────────

export function SafeImage({ src, alt, fallback, sizes }: { src: string; alt: string; fallback: ReactNode; sizes: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <>{fallback}</>;
  return <Image src={src} alt={alt} fill sizes={sizes} className="object-contain" onError={() => setFailed(true)} />;
}
