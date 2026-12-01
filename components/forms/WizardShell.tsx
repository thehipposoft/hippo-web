"use client";

import { useEffect, type ReactNode } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { getLenis } from "@/lib/lenis";
import { ProgressBar } from "./fields";

type WizardShellProps = {
  step: number;
  total: number;
  /** Columna más ancha (pasos con grillas de imágenes) */
  wide?: boolean;
  /** Oculta el contenido hasta restaurar el borrador guardado (evita el salto de paso) */
  ready?: boolean;
  progressLabel: string;
  labels: { back: string; next: string; send: string; sending: string };
  onPrev: () => void;
  onNext: () => void;
  onSubmit: () => void;
  submitting: boolean;
  error?: string;
  /** Pantalla final; si está, reemplaza al formulario */
  success?: { title: string; body: string; backHome: string } | null;
  children: ReactNode;
};

/** Sube al principio sin animación (con Lenis si está activo, si no nativo) */
function scrollToTop() {
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo({ top: 0 });
}

const Spinner = () => (
  <svg className="animate-spin" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
    <circle cx="7" cy="7" r="5" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
    <path d="M12 7a5 5 0 0 0-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/**
 * Estructura común de los formularios por pasos: logo arriba, el paso en el medio y una barra fija
 * abajo con progreso + navegación. Al enviar, muestra la pantalla de éxito.
 */
export default function WizardShell({
  step,
  total,
  wide,
  ready = true,
  progressLabel,
  labels,
  onPrev,
  onNext,
  onSubmit,
  submitting,
  error,
  success,
  children,
}: WizardShellProps) {
  useEffect(() => {
    if (ready) scrollToTop();
  }, [step, ready, success]);

  const isLast = step === total;
  const width = wide ? "max-w-[1040px]" : "max-w-[680px]";

  return (
    <div className="min-h-dvh bg-white text-brand-darkblue">
      <header className="sticky top-0 z-20 border-b border-brand-darkblue/5 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1040px] items-center px-4 md:h-16 md:px-8">
          <Link href="/" aria-label="Hippo">
            <Image src="/assets/images/logo-fullcolor.png" alt="Hippo" width={1870} height={490} priority className="h-7 w-auto md:h-8" />
          </Link>
        </div>
      </header>

      {success ? (
        <main className="mx-auto flex max-w-md flex-col items-center gap-6 px-6 py-24 text-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-brand-blue/20">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden>
              <path d="M5 14L11 20L23 8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 className="font-display text-[clamp(1.9rem,4vw,2.25rem)] font-bold leading-tight">{success.title}</h1>
          <p className="text-[15px] leading-relaxed text-brand-darkblue/70">{success.body}</p>
          <Link
            href="/"
            className="mt-2 flex h-11 items-center justify-center rounded-full bg-brand-darkblue px-6 text-sm font-semibold uppercase text-white transition-opacity hover:opacity-90"
          >
            {success.backHome}
          </Link>
        </main>
      ) : (
        <>
          <main
            className={`${width} mx-auto px-4 pb-44 pt-8 transition-opacity duration-200 md:px-8 md:pb-36 md:pt-14 ${
              ready ? "opacity-100" : "opacity-0"
            }`}
          >
            {children}
          </main>

          <div className="fixed inset-x-0 bottom-0 z-20 border-t border-brand-darkblue/5 bg-white px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 md:px-8">
            <div className="mx-auto flex max-w-[1040px] flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <ProgressBar step={step} total={total} label={progressLabel} />
              <div className="flex items-center gap-2">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={onPrev}
                    className="h-11 cursor-pointer rounded-full border border-brand-darkblue/15 px-5 text-xs font-semibold uppercase text-brand-darkblue/70 transition-colors hover:border-brand-darkblue hover:text-brand-darkblue md:px-6 md:text-sm"
                  >
                    {labels.back}
                  </button>
                )}
                {!isLast ? (
                  <button
                    type="button"
                    onClick={onNext}
                    className="h-11 flex-1 cursor-pointer rounded-full bg-brand-darkblue px-6 text-xs font-semibold uppercase text-white transition-opacity hover:opacity-90 md:flex-none md:text-sm"
                  >
                    {labels.next}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onSubmit}
                    disabled={submitting}
                    className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-blue px-6 text-sm font-semibold uppercase text-brand-darkblue transition-opacity hover:opacity-90 disabled:cursor-default disabled:opacity-50 md:flex-none"
                  >
                    {submitting && <Spinner />}
                    {submitting ? labels.sending : labels.send}
                  </button>
                )}
              </div>
            </div>
            {error && (
              <p className="mx-auto mt-2 max-w-[1040px] text-[13px] text-red-500" role="alert">
                {error}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
