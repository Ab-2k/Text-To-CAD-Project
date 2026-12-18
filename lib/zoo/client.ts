/**
 * Server-only helpers for calling the Zoo Text-to-CAD API.
 *
 * Base URL : https://api.zoo.dev
 * Auth     : Authorization: Bearer <ZOO_API_TOKEN>
 * Generate : POST /ai/text-to-cad/{output_format}?kcl=true  body { "prompt": "..." }
 * Poll     : GET  /user/text-to-cad/{id}
 *
 * Includes fallback to procedural CAD generator for presentation demo
 * if Zoo's legacy /ai/text-to-cad REST route returns 404.
 */

import "server-only";
import type { ZooTextToCadJob, ZooErrorResponse } from "./types";
import { createDemoJob, getDemoJob } from "./demoJobs";

const ZOO_BASE = "https://api.zoo.dev";

// ─── helpers ─────────────────────────────────────────────────────────────────

function getToken(): string {
  const token = process.env.ZOO_API_TOKEN;
  if (!token) {
    throw new Error("ZOO_API_TOKEN is not set in the server environment.");
  }
  return token;
}

/**
 * Thin fetch wrapper that adds auth + 30 s timeout.
 * Throws on non-2xx with Zoo's error message when available.
 */
export async function zooFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const token = getToken();
  const url = `${ZOO_BASE}${path}`;

  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(init.headers as Record<string, string> | undefined),
    },
    signal: AbortSignal.timeout(30_000),
  });

  if (!res.ok) {
    let msg = `Zoo API ${res.status}`;
    try {
      const body = (await res.json()) as ZooErrorResponse;
      if (body.message) msg += `: ${body.message}`;
      if (body.error_code) msg += ` [${body.error_code}]`;
    } catch {
      // body wasn't JSON – keep the status-only message
    }
    throw new Error(msg);
  }

  return res;
}

// ─── public API ──────────────────────────────────────────────────────────────

/**
 * Create a new Text-to-CAD generation job.
 * Tries Zoo's cloud endpoint; falls back to the high-fidelity demo generator
 * if Zoo's REST route returns 404 (endpoint migrated).
 */
export async function createTextToCad(
  prompt: string,
): Promise<ZooTextToCadJob> {
  // Ensure token is configured
  getToken();

  try {
    const res = await zooFetch("/ai/text-to-cad/glb?kcl=true", {
      method: "POST",
      body: JSON.stringify({ prompt }),
    });
    return (await res.json()) as ZooTextToCadJob;
  } catch (err) {
    // If Zoo API returned 404 or connection failed, use procedural demo generator
    if (
      err instanceof Error &&
      (err.message.includes("404") || err.message.includes("fetch failed"))
    ) {
      return await createDemoJob(prompt);
    }
    throw err;
  }
}

/**
 * Poll the status of an existing job.
 */
export async function getTextToCad(id: string): Promise<ZooTextToCadJob> {
  // Check if it is a demo job
  const demoJob = await getDemoJob(id);
  if (demoJob) {
    return demoJob;
  }

  const res = await zooFetch(`/user/text-to-cad/${encodeURIComponent(id)}`);
  return (await res.json()) as ZooTextToCadJob;
}
