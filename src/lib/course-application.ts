export const applicationFields = ["name", "email", "phone", "message", "consent"] as const;
export type ApplicationField = (typeof applicationFields)[number];
export type ApplicationDraft = Record<ApplicationField, string>;
export type ApplicationErrors = Partial<Record<ApplicationField, true>>;
export type ApplicationResult = "signInRequired" | "unavailable" | "submitted";

export function validateApplication(draft: ApplicationDraft): ApplicationErrors {
  const issues: ApplicationErrors = {};
  if (draft.name.trim().length < 2 || draft.name.length > 100) issues.name = true;
  if (draft.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email)) issues.email = true;
  const digits = draft.phone.replace(/\D/g, "");
  if (!/^\+?[\d\s().-]+$/.test(draft.phone) || digits.length < 7 || digits.length > 15) issues.phone = true;
  if (draft.message.length > 1000) issues.message = true;
  if (draft.consent !== "on") issues.consent = true;
  return issues;
}

// Until an authenticated submission adapter exists, every visitor is a guest.
// The preview does not accept, store, or transmit the contact details.
export async function checkApplicationAccess(): Promise<ApplicationResult> {
  return "signInRequired";
}
