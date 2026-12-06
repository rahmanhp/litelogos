/** "Notify me" request parsing, shared by the API route and its unit tests. No server-only imports here. */

export const EMAIL_MAX_LENGTH = 254;
/** Enough to reject obvious typos; the real check is the launch email itself. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export type NotifyRequest =
  | { kind: "email"; email: string }
  /** The honeypot field was filled: answer as if it worked, store nothing. */
  | { kind: "bot" }
  | { kind: "invalid" };

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

export function isValidEmail(value: string) {
  return value.length <= EMAIL_MAX_LENGTH && EMAIL_PATTERN.test(value);
}

/** Reads `{ email, company }`, where `company` is the hidden honeypot field people never see. */
export function parseNotifyRequest(raw: unknown): NotifyRequest {
  if (!raw || typeof raw !== "object") return { kind: "invalid" };
  const { email, company } = raw as Record<string, unknown>;
  if (typeof company === "string" && company.trim() !== "") return { kind: "bot" };
  if (typeof email !== "string") return { kind: "invalid" };
  const normalized = normalizeEmail(email);
  return isValidEmail(normalized) ? { kind: "email", email: normalized } : { kind: "invalid" };
}
