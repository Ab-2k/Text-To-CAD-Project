import { createHmac, timingSafeEqual } from "node:crypto";
import type { ZooTextToCadJob } from "./types";
import { generateCadFromPrompt } from "./demoGenerator";

const DEMO_ID_PREFIX = "cad_";
const DEMO_JOB_TTL_MS = 10 * 60 * 1000; // 10 minutes

interface EncodedJobPayload {
  /** User prompt */
  p: string;
  /** Creation epoch-ms */
  t: number;
}

function getSigningSecret(): string {
  return process.env.ZOO_API_TOKEN || "local-demo-fallback-secret";
}

function signPayload(payloadB64: string): string {
  return createHmac("sha256", getSigningSecret())
    .update(payloadB64)
    .digest("base64url");
}

function encodeDemoJobId(prompt: string, createdAtMs: number): string {
  const payload: EncodedJobPayload = { p: prompt, t: createdAtMs };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = signPayload(payloadB64);
  return `${DEMO_ID_PREFIX}${payloadB64}.${sig}`;
}

function decodeDemoJobId(id: string): EncodedJobPayload | null {
  if (!id.startsWith(DEMO_ID_PREFIX)) return null;

  const rest = id.slice(DEMO_ID_PREFIX.length);
  const dotIdx = rest.indexOf(".");
  if (dotIdx <= 0) return null;

  const payloadB64 = rest.slice(0, dotIdx);
  const providedSig = rest.slice(dotIdx + 1);
  if (!providedSig) return null;

  const expectedSig = signPayload(payloadB64);
  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (
    providedBuf.length !== expectedBuf.length ||
    !timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as Partial<EncodedJobPayload>;

    if (typeof parsed.p !== "string" || typeof parsed.t !== "number") {
      return null;
    }
    return { p: parsed.p, t: parsed.t };
  } catch {
    return null;
  }
}

/**
 * Creates a stateless CAD generation job for serverless / demo mode.
 * Encodes and HMAC-signs the prompt inside the returned job ID so polling
 * works reliably across separate Vercel serverless function invocations.
 */
export async function createDemoJob(prompt: string): Promise<ZooTextToCadJob> {
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();

  return {
    type: "text_to_cad",
    id: encodeDemoJobId(prompt, nowMs),
    status: "queued",
    prompt,
    created_at: nowIso,
    started_at: nowIso,
  };
}

/**
 * Resolves a stateless demo CAD job on poll by verifying its signed ID
 * and generating the GLB, KCL, and STEP outputs on demand.
 * Returns null if `id` is not a demo job ID (allowing real Zoo IDs to pass through).
 */
export async function getDemoJob(id: string): Promise<ZooTextToCadJob | null> {
  if (!id.startsWith(DEMO_ID_PREFIX)) {
    return null;
  }

  const decoded = decodeDemoJobId(id);
  if (!decoded) {
    return {
      type: "text_to_cad",
      id,
      status: "failed",
      prompt: "",
      error: "Invalid or tampered generation job ID.",
    };
  }

  if (Date.now() - decoded.t > DEMO_JOB_TTL_MS) {
    return {
      type: "text_to_cad",
      id,
      status: "failed",
      prompt: decoded.p,
      error: "Generation job expired. Please generate again.",
    };
  }

  try {
    const generated = await generateCadFromPrompt(decoded.p);
    const nowIso = new Date().toISOString();
    return {
      type: "text_to_cad",
      id,
      status: "completed",
      prompt: decoded.p,
      code: generated.kcl,
      outputs: {
        "model.glb": generated.glbBase64,
        "model.step": generated.stepContent,
      },
      created_at: new Date(decoded.t).toISOString(),
      started_at: new Date(decoded.t).toISOString(),
      completed_at: nowIso,
    };
  } catch (err) {
    return {
      type: "text_to_cad",
      id,
      status: "failed",
      prompt: decoded.p,
      error:
        err instanceof Error
          ? err.message
          : "Failed to generate 3D CAD model.",
    };
  }
}
