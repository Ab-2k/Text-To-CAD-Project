"use client";

interface KclCodeBlockProps {
  code: string;
}

export default function KclCodeBlock({ code }: KclCodeBlockProps) {
  return (
    <div className="rounded-lg border border-gray-700 bg-gray-900 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-700 bg-gray-800">
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
          KCL Code
        </span>
      </div>
      <pre className="p-4 overflow-x-auto text-sm text-gray-300 leading-relaxed max-h-80">
        <code>{code}</code>
      </pre>
    </div>
  );
}
