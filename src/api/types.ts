// Mirrors pension_ask_us/schemas.py. Keep in sync with the backend.

export interface AskRequest {
  question: string;
  top_k?: number | null;
}

export interface Source {
  title: string;
  url: string;
  score: number;
}

export interface EvidenceTable {
  title: string;
  headers: string[];
  rows: string[][];
  effective_from?: string | null;
  source_url: string;
}

export type FallbackReason =
  | "model_busy" | "model_unreachable" | "model_not_found" | "model_timeout"
  | "provider_error" | "empty_response" | "incomplete_response" | "invalid_response"
  | "unsupported_number" | "unsupported_date" | "scope_rejected" | "missing_table" | "internal_error";

export interface AskResponse {
  question: string;
  answer: string;
  sources: Source[];
  top_source?: Source | null;
  evidence_tables?: EvidenceTable[];
  selected_rate?: string | null;
  fallback_reason?: FallbackReason | null;
  generation_mode?: "model" | "extractive" | "fallback" | "no_evidence";
}

export interface ShareRequest {
  recipient: string;
  question: string;
  article_title: string;
  article_url: string;
  note?: string | null;
}

export interface ShareResponse {
  recipient: string;
  article_url: string;
}

export interface IngestRequest {
  urls?: string[] | null;
}

export interface IngestResponse {
  articles_ingested: number;
  chunks_indexed: number;
}

export interface HealthResponse {
  status: string;
  indexed_chunks: number;
}

// Matches the JSON body produced by
// pension_ask_us/api/exception_handlers.py.
export interface ApiErrorBody {
  error: string;
  message: string;
  details: Record<string, unknown>;
}
