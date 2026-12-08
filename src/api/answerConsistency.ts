import type { AskResponse } from "./types";

export const CONSISTENCY_MESSAGE =
  "I couldn't produce a reliable answer from the retrieved information. Please check the linked source articles or clarify your question.";

// Apply before storing a response and again before rendering/sharing it.
// This also protects against older backend versions.
export function ensureConsistentAnswer(response: AskResponse): AskResponse {
  const provided = response.evidence_tables ?? [];
  const valid = provided.filter(t =>
    t.headers.length > 0 && t.headers.every(h => h.trim()) && t.rows.length > 0 &&
    t.rows.every(row => row.length === t.headers.length && row.every(cell => cell.trim())));
  const unsupported = valid.length === 0 && /\b(tables?|tabular)\b/i.test(response.answer);
  if (unsupported) {
    return {...response, answer: CONSISTENCY_MESSAGE, generation_mode: "no_evidence", fallback_reason: "missing_table",
      evidence_tables: [], selected_rate: null};
  }
  if (valid.length !== provided.length || (!valid.length && response.selected_rate)) {
    return {...response, evidence_tables: valid, selected_rate: valid.length ? response.selected_rate : null};
  }
  return response;
}
