import { describe, expect, it } from "vitest";
import { fallbackMessage } from "../api/fallbackMessage";

describe("Fallback explanations", () => {
  it.each([
    ["model_busy", "handling another question"],
    ["model_unreachable", "could not be reached"],
    ["model_not_found", "not available"],
    ["model_timeout", "took too long"],
    ["provider_error", "returned an error"],
    ["empty_response", "returned no explanation"],
    ["incomplete_response", "was incomplete"],
    ["invalid_response", "unreadable response"],
    ["unsupported_number", "A figure"],
    ["unsupported_date", "A date"],
    ["scope_rejected", "evidence requirements"],
    ["missing_table", "table that was not available"],
    ["internal_error", "could not be completed"],
  ])("explains %s without claiming the model is offline", (reason, phrase) => {
    expect(fallbackMessage(reason)).toContain(phrase);
    expect(fallbackMessage(reason)).not.toContain("temporarily unavailable");
  });
  it.each([undefined, null, "future_reason", "__proto__"])("handles missing/unknown reason %s", reason => {
    expect(fallbackMessage(reason)).toBe("The AI explanation could not be used. Showing source evidence instead.");
  });
});
