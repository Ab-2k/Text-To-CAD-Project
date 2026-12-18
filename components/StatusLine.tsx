"use client";

interface StatusLineProps {
  status: string;
  elapsedSeconds: number;
}

export default function StatusLine({ status, elapsedSeconds }: StatusLineProps) {
  const label = STATUS_LABELS[status] ?? status;
  const color = STATUS_COLORS[status] ?? "text-gray-400";

  return (
    <div className="flex items-center gap-3 text-sm">
      {/* Spinner for non-terminal states */}
      {!["completed", "failed"].includes(status) && (
        <svg
          className="animate-spin h-4 w-4 text-blue-400"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      )}

      <span className={color}>{label}</span>
      <span className="text-gray-500">({elapsedSeconds}s elapsed)</span>
    </div>
  );
}

const STATUS_LABELS: Record<string, string> = {
  queued: "Queued — waiting for a worker…",
  uploaded: "Uploaded — preparing model…",
  in_progress: "In progress — generating your CAD model…",
  completed: "✓ Completed",
  failed: "✗ Failed",
};

const STATUS_COLORS: Record<string, string> = {
  queued: "text-yellow-400",
  uploaded: "text-yellow-400",
  in_progress: "text-blue-400",
  completed: "text-green-400",
  failed: "text-red-400",
};
