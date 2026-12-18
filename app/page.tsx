"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import StatusLine from "@/components/StatusLine";
import KclCodeBlock from "@/components/KclCodeBlock";
import ErrorBox from "@/components/ErrorBox";
import DownloadButtons from "@/components/DownloadButtons";
import ViewerErrorBoundary from "@/components/ViewerErrorBoundary";
import type { GenerateResponse, StatusResponse } from "@/lib/zoo/types";

// Lazy-load the 3D viewer (it pulls in three.js which is heavy)
const ModelViewer = dynamic(() => import("@/components/ModelViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full text-gray-500 text-sm">
      Loading 3D viewer…
    </div>
  ),
});

const POLL_INTERVAL_MS = 2_000;
const CLIENT_TIMEOUT_MS = 120_000;

export default function Home() {
  // ── state ────────────────────────────────────────────────────────────────
  const [prompt, setPrompt] = useState("");
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [glbDataUrl, setGlbDataUrl] = useState<string | null>(null);
  const [kclCode, setKclCode] = useState<string | null>(null);
  const [stepContent, setStepContent] = useState<string | null>(null);

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startRef = useRef<number>(0);

  // ── cleanup helper ─────────────────────────────────────────────────────
  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Clean up on unmount
  useEffect(() => stopPolling, [stopPolling]);

  // ── generate handler ───────────────────────────────────────────────────
  const handleGenerate = useCallback(async () => {
    // Reset
    setRunning(true);
    setError(null);
    setStatus(null);
    setGlbDataUrl(null);
    setKclCode(null);
    setStepContent(null);
    setElapsed(0);
    stopPolling();

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim() }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
        throw new Error(body.error ?? `HTTP ${res.status}`);
      }

      const { id, status: initStatus } = (await res.json()) as GenerateResponse;
      setStatus(initStatus);

      // Start elapsed-time counter
      startRef.current = Date.now();
      timerRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - startRef.current) / 1000));
      }, 1_000);

      // Start polling
      pollRef.current = setInterval(async () => {
        // Client-side timeout
        if (Date.now() - startRef.current > CLIENT_TIMEOUT_MS) {
          stopPolling();
          setRunning(false);
          setError("Client timeout: generation took longer than 120 seconds.");
          return;
        }

        try {
          const pollRes = await fetch(`/api/status/${encodeURIComponent(id)}`);
          if (!pollRes.ok) {
            const body = await pollRes
              .json()
              .catch(() => ({ error: `HTTP ${pollRes.status}` }));
            throw new Error(body.error ?? `HTTP ${pollRes.status}`);
          }

          const data = (await pollRes.json()) as StatusResponse;
          setStatus(data.status);

          if (data.status === "completed") {
            stopPolling();
            setRunning(false);
            setGlbDataUrl(data.glbDataUrl ?? null);
            setKclCode(data.code ?? null);
            setStepContent(data.stepContent ?? null);
          } else if (data.status === "failed") {
            stopPolling();
            setRunning(false);
            setError(data.error ?? "Generation failed.");
          }
        } catch (pollErr) {
          // Don't stop polling on transient errors – just surface the latest
          console.error("Poll error:", pollErr);
        }
      }, POLL_INTERVAL_MS);
    } catch (err) {
      setRunning(false);
      setError(err instanceof Error ? err.message : "Unknown error");
    }
  }, [prompt, stopPolling]);

  // ── disabled state for the button ──────────────────────────────────────
  const buttonDisabled = running || prompt.trim().length === 0;

  // ── render ─────────────────────────────────────────────────────────────
  return (
    <main className="flex-1 flex flex-col lg:flex-row gap-6 p-6 max-w-7xl mx-auto w-full">
      {/* LEFT PANEL — prompt + controls */}
      <section className="lg:w-[380px] shrink-0 flex flex-col gap-4">
        <h1 className="text-2xl font-bold tracking-tight">
          Text → CAD
        </h1>
        <p className="text-sm text-gray-400">
          Describe a 3D part to generate its CAD model.
        </p>

        <textarea
          className="w-full rounded-lg border border-gray-700 bg-gray-900 p-3 text-sm text-gray-200 placeholder-gray-500 resize-y min-h-[100px] focus:outline-none focus:ring-2 focus:ring-blue-600"
          placeholder="Describe your 3D CAD model with dimensions..."
          maxLength={1000}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={running}
        />

        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">
            {prompt.length} / 1 000
          </span>
          <button
            className="px-5 py-2 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            disabled={buttonDisabled}
            onClick={handleGenerate}
          >
            {running ? "Generating…" : "Generate"}
          </button>
        </div>

        {/* Status line */}
        {status && <StatusLine status={status} elapsedSeconds={elapsed} />}

        {/* Download Buttons (STEP for SolidWorks, GLB for 3D viewers) */}
        {(stepContent || glbDataUrl) && (
          <DownloadButtons
            stepContent={stepContent}
            glbDataUrl={glbDataUrl}
            prompt={prompt}
          />
        )}

        {/* Error box */}
        {error && <ErrorBox message={error} />}

        {/* KCL code */}
        {kclCode && <KclCodeBlock code={kclCode} />}
      </section>

      {/* RIGHT PANEL — 3D viewer */}
      <section className="flex-1 rounded-lg border border-gray-700 bg-gray-900 min-h-[400px] lg:min-h-0 overflow-hidden relative">
        <ViewerErrorBoundary>
          {glbDataUrl ? (
            <ModelViewer glbDataUrl={glbDataUrl} />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-gray-500 text-sm">
              {running
                ? "Waiting for model…"
                : "Your 3D model will appear here."}
            </div>
          )}
        </ViewerErrorBoundary>
      </section>
    </main>
  );
}
