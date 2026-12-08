import type { FallbackReason } from "./types";

const messages: Record<FallbackReason, string> = {
  model_busy: "The AI model is handling another question. Showing source evidence instead.",
  model_unreachable: "The AI model could not be reached. Showing source evidence instead.",
  model_not_found: "The configured AI model is not available. Showing source evidence instead.",
  model_timeout: "The AI model took too long to respond. Showing source evidence instead.",
  provider_error: "The AI service returned an error. Showing source evidence instead.",
  empty_response: "The AI model returned no explanation. Showing source evidence instead.",
  incomplete_response: "The AI response was incomplete. Showing source evidence instead.",
  invalid_response: "The AI service returned an unreadable response. Showing source evidence instead.",
  unsupported_number: "A figure in the AI explanation could not be verified against the supplied information. Showing source evidence instead.",
  unsupported_date: "A date in the AI explanation could not be verified against the supplied information. Showing source evidence instead.",
  scope_rejected: "The AI explanation did not meet the evidence requirements. Showing source evidence instead.",
  missing_table: "The AI explanation referred to a table that was not available. Please check the source articles or clarify your question.",
  internal_error: "The AI explanation could not be completed. Showing source evidence instead.",
};

export function fallbackMessage(reason?: string | null): string {
  return reason && Object.prototype.hasOwnProperty.call(messages, reason)
    ? messages[reason as FallbackReason]
    : "The AI explanation could not be used. Showing source evidence instead.";
}
