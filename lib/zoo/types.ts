/**
 * TypeScript types for the Zoo Text-to-CAD API.
 * Derived from the Zoo OpenAPI spec at https://api.zoo.dev/
 */

/** Status values returned by the Zoo API for async jobs */
export type ZooJobStatus =
  | "queued"
  | "uploaded"
  | "in_progress"
  | "completed"
  | "failed";

/** The type discriminator for Zoo ML responses */
export type ZooMlType = "text_to_cad" | "text_to_cad_iteration";

/** Feedback values that can be attached to a Zoo ML response */
export type ZooFeedback =
  | "thumbs_up"
  | "thumbs_down"
  | "accepted"
  | "rejected";

/**
 * Full Zoo Text-to-CAD job response.
 * Returned by both `POST /ai/text-to-cad/{format}` (create)
 * and `GET /user/text-to-cad/{id}` (poll).
 */
export interface ZooTextToCadJob {
  /** Discriminator – "text_to_cad" or "text_to_cad_iteration" */
  type: ZooMlType;
  /** UUID of this job */
  id: string;
  /** Current async status */
  status: ZooJobStatus;
  /** The prompt that was sent */
  prompt: string;
  /** Generated KCL source code (populated on completion if kcl=true) */
  code?: string | null;
  /**
   * Map of output filename → base64-encoded file content.
   * Keys are like "output.glb", "output.step", etc.
   * Only populated when status === "completed".
   */
  outputs?: Record<string, string> | null;
  /** Error message if status === "failed" */
  error?: string | null;
  /** ML model identifier: "cad", "kcl", "kcl_iteration" */
  model?: string | null;
  /** Version string of the ML model used */
  model_version?: string | null;
  /** Human feedback, if any */
  feedback?: ZooFeedback | null;
  /** The output format that was requested */
  output_format?: string | null;
  /** Conversation this job belongs to (if any) */
  conversation_id?: string | null;
  /** Owner user id */
  user_id?: string | null;
  /** ISO-8601 timestamps */
  created_at?: string | null;
  updated_at?: string | null;
  started_at?: string | null;
  completed_at?: string | null;
}

/**
 * Zoo API error response shape.
 */
export interface ZooErrorResponse {
  error_code?: string;
  message: string;
}

// ---------------------------------------------------------------------------
// App-level types (returned by our own API routes)
// ---------------------------------------------------------------------------

/** POST /api/generate – request body */
export interface GenerateRequest {
  prompt: string;
}

/** POST /api/generate – response body */
export interface GenerateResponse {
  id: string;
  status: ZooJobStatus;
}

/** GET /api/status/[id] – response body */
export interface StatusResponse {
  status: ZooJobStatus;
  /** KCL source code (when completed) */
  code?: string | null;
  /** GLB as a data:model/gltf-binary;base64,… URL (when completed) */
  glbDataUrl?: string | null;
  /** Whether a STEP file was also returned */
  hasStep?: boolean;
  /** STEP file content for SolidWorks/CAD export (when completed) */
  stepContent?: string | null;
  /** Error message from Zoo (when failed) */
  error?: string | null;
}
