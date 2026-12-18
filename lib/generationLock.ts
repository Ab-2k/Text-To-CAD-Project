/**
 * In-memory generation lock.
 *
 * Only one Text-to-CAD generation may run at a time.
 * - Auto-expires after 150 seconds (safety net).
 * - Released immediately when the job reaches "completed" or "failed".
 */

interface Lock {
  jobId: string;
  /** epoch-ms when the lock was acquired */
  acquiredAt: number;
}

const LOCK_TTL_MS = 150_000; // 150 seconds

let currentLock: Lock | null = null;

/** Try to acquire the lock. Returns true on success. */
export function acquireLock(jobId: string): boolean {
  // In serverless environments (e.g. Vercel), /api/generate and /api/status/[id]
  // may run in separate containers without shared memory, so holding an in-memory
  // cross-request lock would leave /api/generate falsely locked after completion.
  if (process.env.VERCEL === "1") return true;

  pruneExpired();
  if (currentLock) return false;
  currentLock = { jobId, acquiredAt: Date.now() };
  return true;
}

/** Release the lock (call when job is completed or failed). */
export function releaseLock(): void {
  currentLock = null;
}

/** Check whether the lock is currently held (accounting for TTL). */
export function isLocked(): boolean {
  pruneExpired();
  return currentLock !== null;
}

/** Return the job id that holds the lock, or null. */
export function lockedJobId(): string | null {
  pruneExpired();
  return currentLock?.jobId ?? null;
}

// ─── internal ────────────────────────────────────────────────────────────────

function pruneExpired(): void {
  if (currentLock && Date.now() - currentLock.acquiredAt > LOCK_TTL_MS) {
    currentLock = null;
  }
}
