"use client";

import { useState } from "react";

interface DownloadButtonsProps {
  stepContent?: string | null;
  glbDataUrl?: string | null;
  prompt: string;
}

export default function DownloadButtons({
  stepContent,
  glbDataUrl,
  prompt,
}: DownloadButtonsProps) {
  const [downloading, setDownloading] = useState<string | null>(null);

  const getBaseName = () => {
    const cleaned = prompt
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .slice(0, 25);
    return cleaned || "cad_model";
  };

  const handleDownloadStep = () => {
    if (!stepContent) return;
    setDownloading("step");
    try {
      const blob = new Blob([stepContent], {
        type: "application/step;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${getBaseName()}.step`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Failed to download STEP file:", e);
    } finally {
      setTimeout(() => setDownloading(null), 800);
    }
  };

  const handleDownloadGlb = () => {
    if (!glbDataUrl) return;
    setDownloading("glb");
    try {
      const b64 = glbDataUrl.includes(",")
        ? glbDataUrl.split(",")[1]
        : glbDataUrl;
      const binaryStr = atob(b64);
      const len = binaryStr.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: "model/gltf-binary" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${getBaseName()}.glb`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Failed to download GLB file:", e);
    } finally {
      setTimeout(() => setDownloading(null), 800);
    }
  };

  return (
    <div className="flex flex-wrap gap-2 items-center pt-2 border-t border-gray-800">
      {/* STEP Download Button */}
      {stepContent && (
        <button
          onClick={handleDownloadStep}
          className="flex-1 min-w-[170px] inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-emerald-400"
          title="Download ISO 10303-21 STEP solid body file for SolidWorks, Fusion 360, and FreeCAD"
        >
          <svg
            className="w-4 h-4 shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          <span>
            {downloading === "step" ? "Downloading…" : "Download STEP (.step)"}
          </span>
          <span className="bg-emerald-700/60 text-[10px] uppercase font-mono px-1.5 py-0.5 rounded text-emerald-100 ml-1">
            SolidWorks
          </span>
        </button>
      )}

      {/* GLB Download Button */}
      {glbDataUrl && (
        <button
          onClick={handleDownloadGlb}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-200 text-xs font-medium transition-all focus:outline-none focus:ring-2 focus:ring-gray-600"
          title="Download binary glTF (GLB) file for 3D viewers and Blender"
        >
          <svg
            className="w-3.5 h-3.5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10"
            />
          </svg>
          <span>{downloading === "glb" ? "…" : "Download GLB"}</span>
        </button>
      )}
    </div>
  );
}
