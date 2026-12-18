"use client";

interface ErrorBoxProps {
  message: string;
}

export default function ErrorBox({ message }: ErrorBoxProps) {
  return (
    <div className="rounded-lg border border-red-700 bg-red-950/50 px-4 py-3 text-sm text-red-300">
      <span className="font-semibold text-red-400">Error: </span>
      {message}
    </div>
  );
}
