export const emailTokenCookie = "learncraft-email-auth";

export function emailFlow(value: string | null) {
  return value === "confirmation" || value === "recovery" ? value : null;
}

export function validEmailToken(value: string | null): value is string {
  return !!value && /^[A-Za-z0-9_-]{32,200}$/.test(value);
}

export function readEmailGrant(value: string | undefined) {
  const [flowValue, method, credential, flowId] = value?.split(":") ?? [];
  const flow = emailFlow(flowValue ?? null);
  if (!flow || !validEmailToken(credential ?? null)) return null;
  if (method !== "hash" && method !== "code") return null;
  return { flow, method, credential, flowId: flowId || undefined };
}

export type AuthMode = "signIn" | "signUp" | "forgot" | "verify" | "reset";
export type AuthAction = AuthMode | "resend" | "google";
export type AuthError = "invalidEmail" | "requiredPassword" | "weakPassword" | "passwordMismatch"
  | "invalidCredentials" | "emailNotConfirmed" | "rateLimited" | "linkExpired" | "emailBrowserMismatch" | "unavailable" | "requestFailed";
export type AuthState = { error?: AuthError; success?: "checkEmail" | "recoverySent"; email?: string };
