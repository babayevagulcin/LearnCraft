import { hostedDevelopmentConfig } from "@/lib/supabase/development-target";

export function developmentAuthConfig() {
  if (process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production") return null;
  if (process.env.LEARNCRAFT_HOSTED_DEV_PROJECT_REF !== "slvqwmvtxwijsrumjyfz") return null;
  const configuredOrigin = process.env.LEARNCRAFT_HOSTED_DEV_AUTH_ORIGIN;
  if (!configuredOrigin) return null;

  try {
    const origin = new URL(configuredOrigin);
    const isLoopback = ["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname);
    if (origin.origin !== configuredOrigin || (origin.protocol !== "https:" && !(isLoopback && origin.protocol === "http:"))) return null;
    const config = hostedDevelopmentConfig();
    return { ...config, origin: origin.origin, secure: origin.protocol === "https:", sessionCookie: `sb-${config.projectRef}-auth-token` };
  } catch {
    return null;
  }
}

export function authCookies(secure: boolean) {
  return { httpOnly: true, secure, sameSite: "lax" as const, path: "/" };
}
