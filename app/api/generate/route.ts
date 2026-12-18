import { NextResponse } from "next/server";
import { createTextToCad } from "@/lib/zoo/client";
import { acquireLock } from "@/lib/generationLock";
import type { GenerateRequest, GenerateResponse } from "@/lib/zoo/types";

export async function POST(request: Request) {
  // 1. Check token is configured
  if (!process.env.ZOO_API_TOKEN) {
    return NextResponse.json(
      { error: "Server misconfiguration: ZOO_API_TOKEN is not set." },
      { status: 500 },
    );
  }

  // 2. Parse & validate body
  let body: GenerateRequest;
  try {
    body = (await request.json()) as GenerateRequest;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400 },
    );
  }

  const prompt = (body.prompt ?? "").trim();
  if (!prompt) {
    return NextResponse.json(
      { error: "prompt is required and must be non-empty." },
      { status: 400 },
    );
  }
  if (prompt.length > 1000) {
    return NextResponse.json(
      { error: "prompt must be at most 1 000 characters." },
      { status: 400 },
    );
  }

  // 3. Acquire generation lock
  // We pass a temporary id; we'll update once Zoo returns the real one.
  const tempId = `pending-${Date.now()}`;
  if (!acquireLock(tempId)) {
    return NextResponse.json(
      { error: "A generation is already in progress. Please wait." },
      { status: 409 },
    );
  }

  // 4. Call Zoo API
  try {
    const job = await createTextToCad(prompt);

    // Update lock with the real job id (re-acquire is fine since we hold it)
    // Simply release & re-acquire with the real id
    const { releaseLock, acquireLock: acquire } = await import(
      "@/lib/generationLock"
    );
    releaseLock();
    acquire(job.id);

    const response: GenerateResponse = {
      id: job.id,
      status: job.status,
    };
    return NextResponse.json(response, { status: 200 });
  } catch (err) {
    // Release the lock on failure so the user can retry
    const { releaseLock } = await import("@/lib/generationLock");
    releaseLock();

    const message =
      err instanceof Error ? err.message : "Unknown error calling Zoo API.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
