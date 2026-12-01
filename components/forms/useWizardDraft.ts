"use client";

import { useCallback, useEffect, useState } from "react";

type Saved<T> = { v: 1; step: number; data: T };

function load<T>(key: string): Saved<T> | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Saved<T>;
    if (parsed?.v !== 1 || typeof parsed.step !== "number" || !parsed.data) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Paso + datos de un formulario por pasos, guardados en localStorage para no perder lo escrito si
 * se recarga la página. Se restaura en silencio (sin preguntar). `clear()` borra el borrador al enviar.
 */
export function useWizardDraft<T extends object>(key: string, initial: T, total: number) {
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(1);
  const [data, setData] = useState<T>(initial);

  useEffect(() => {
    const saved = load<T>(key);
    if (saved) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setData({ ...initial, ...saved.data });
      setStep(Math.min(Math.max(1, saved.step), total));
    }
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(key, JSON.stringify({ v: 1, step, data } satisfies Saved<T>));
    } catch {
      /* storage no disponible: se ignora */
    }
  }, [key, ready, step, data]);

  const clear = useCallback(() => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  }, [key]);

  return { ready, step, setStep, data, setData, clear };
}
