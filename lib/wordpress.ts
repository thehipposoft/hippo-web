import { NextResponse } from "next/server";

export { EMAIL_RE } from "./validation";

// Reenvío de los formularios a WordPress desde el servidor: la application password nunca llega
// al bundle del cliente. Variables (en .env.local / Vercel): WP_APP_USER, WP_APP_PASS y el
// endpoint de cada formulario (WP_SURVEY_ENDPOINT, WP_BRANDING_ENDPOINT).

const MAX_BODY_BYTES = 100_000;

type Json = Record<string, unknown>;

export const str = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

/**
 * Lee el body, lo valida con `isValid` y lo reenvía al endpoint de WordPress indicado por
 * `endpointEnv`. Responde `{ success }` con el status adecuado.
 */
export async function forwardToWordPress(
  request: Request,
  { endpointEnv, tag, isValid }: { endpointEnv: string; tag: string; isValid: (body: Json) => boolean },
) {
  const endpoint = process.env[endpointEnv];
  const user = process.env.WP_APP_USER;
  const pass = process.env.WP_APP_PASS;

  if (!endpoint || !user || !pass) {
    console.error(`[${tag}] Missing ${endpointEnv} / WP_APP_USER / WP_APP_PASS`);
    return NextResponse.json({ success: false, message: "Server not configured" }, { status: 500 });
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ success: false, message: "Payload too large" }, { status: 413 });
  }

  let body: Json;
  try {
    body = JSON.parse(raw) as Json;
  } catch {
    return NextResponse.json({ success: false, message: "Invalid JSON" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || !isValid(body)) {
    return NextResponse.json({ success: false, message: "Missing required fields" }, { status: 400 });
  }

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Basic " + Buffer.from(`${user}:${pass}`).toString("base64"),
      },
      body: raw,
      cache: "no-store",
    });
    const json = (await res.json().catch(() => ({}))) as Json;
    if (res.ok && json.success) return NextResponse.json({ success: true });
    console.error(`[${tag}] WP rejected submission`, res.status, json?.message);
    return NextResponse.json({ success: false, message: "Upstream error" }, { status: 502 });
  } catch (err) {
    console.error(`[${tag}] WP request failed`, err);
    return NextResponse.json({ success: false, message: "Upstream unreachable" }, { status: 502 });
  }
}
