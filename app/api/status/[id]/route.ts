import { NextResponse } from "next/server";
import { getTextToCad } from "@/lib/zoo/client";
import { releaseLock } from "@/lib/generationLock";
import type { StatusResponse } from "@/lib/zoo/types";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!id) {
    return NextResponse.json({ error: "Missing job id." }, { status: 400 });
  }

  try {
    const job = await getTextToCad(id);

    // Release the lock when the job reaches a terminal state
    if (job.status === "completed" || job.status === "failed") {
      releaseLock();
    }

    // Build the response
    const response: StatusResponse = {
      status: job.status,
    };

    if (job.status === "completed") {
      response.code = job.code ?? null;

      // Find the GLB output in the outputs map
      if (job.outputs) {
        const glbEntry = Object.entries(job.outputs).find(([key]) =>
          key.toLowerCase().endsWith(".glb"),
        );
        if (glbEntry) {
          response.glbDataUrl = `data:model/gltf-binary;base64,${glbEntry[1]}`;
        }

        // Check for STEP output
        const stepEntry = Object.entries(job.outputs).find(
          ([key]) =>
            key.toLowerCase().endsWith(".step") ||
            key.toLowerCase().endsWith(".stp"),
        );
        if (stepEntry) {
          response.hasStep = true;
          response.stepContent = stepEntry[1];
        }
      }
    }

    if (job.status === "failed") {
      response.error = job.error ?? "Generation failed (no details from Zoo).";
    }

    return NextResponse.json(response, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to poll Zoo API.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
