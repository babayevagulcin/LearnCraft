export const applicationFields = ["name", "email", "phone", "message", "consent"] as const;
export type ApplicationField = (typeof applicationFields)[number];
export type ApplicationDraft = Record<ApplicationField, string>;
export type ApplicationErrors = Partial<Record<ApplicationField, true>>;
export type ApplicationResult = "signInRequired" | "unavailable" | "submitted" | "duplicate" | "failed";

export function readApplicationDraft(form: FormData): ApplicationDraft {
  return {
    name: String(form.get("name") ?? "").trim(), email: String(form.get("email") ?? "").trim(),
    phone: String(form.get("phone") ?? "").trim(), message: String(form.get("message") ?? "").trim(),
    consent: String(form.get("consent") ?? ""),
  };
}

export function normalizeContactPhone(phone: string) {
  return phone.replace(/[\s().-]/g, "");
}

export function validContactPhone(phone: string) {
  return /^\+?[1-9][0-9]{6,14}$/.test(normalizeContactPhone(phone));
}

export function validateApplication(draft: ApplicationDraft): ApplicationErrors {
  const issues: ApplicationErrors = {};
  if (draft.name.trim().length < 2 || draft.name.length > 100) issues.name = true;
  if (draft.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email)) issues.email = true;
  if (!validContactPhone(draft.phone)) issues.phone = true;
  if (draft.message.length > 1000) issues.message = true;
  if (draft.consent !== "on") issues.consent = true;
  return issues;
}
