"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { routes } from "@/config/routes";
import { authPath, queryPath, returnPath, type AuthLocale } from "./paths";
import { authCookies, developmentAuthConfig } from "./config";
import { emailTokenCookie, readEmailGrant, type AuthAction, type AuthError, type AuthState } from "./flow";
import { authClient } from "./session";

function authError(error: { code?: string; status?: number }): AuthError {
  if (error.code === "invalid_credentials") return "invalidCredentials";
  if (error.code === "email_not_confirmed") return "emailNotConfirmed";
  if (error.code === "weak_password" || error.code === "same_password") return "weakPassword";
  if (error.code === "otp_expired") return "linkExpired";
  return error.status === 429 ? "rateLimited" : "requestFailed";
}

export async function performAuth(
  action: AuthAction, locale: AuthLocale, requestedPath: string, _previous: AuthState, data: FormData,
): Promise<AuthState> {
  const config = developmentAuthConfig();
  const client = await authClient(true);
  if (!config || !client) return { error: "unavailable" };

  const destination = returnPath(locale, requestedPath);
  const signIn = authPath(locale, routes.signIn);
  const tokenUrl = (flow: "confirmation" | "recovery") => new URL(queryPath("/api/auth/email", {
    locale, flow, returnTo: destination,
  }), config.origin).href;

  if (action === "google") {
    const response = await fetch(new URL("/auth/v1/settings", config.url), {
      headers: { apikey: config.key }, cache: "no-store", redirect: "error",
    }).catch(() => null);
    const settings = response?.ok ? await response.json().catch(() => null) : null;
    if (settings?.external?.google !== true) return { error: "unavailable" };
    const callback = new URL(queryPath("/api/auth/callback", { locale, returnTo: destination }), config.origin);
    const result = await client.auth.signInWithOAuth({ provider: "google", options: { redirectTo: callback.href, skipBrowserRedirect: true } });
    if (result.error || !result.data.url) return { error: "unavailable" };
    const url = new URL(result.data.url);
    if (url.origin !== config.url || url.pathname !== "/auth/v1/authorize") return { error: "unavailable" };
    redirect(url.href);
  }

  const password = String(data.get("password") ?? "");
  if (action === "signIn" && (!password || password.length > 1024)) return { error: "requiredPassword" };
  if (action === "signUp" || action === "reset") {
    if (password.length < 8 || new TextEncoder().encode(password).length > 72) return { error: "weakPassword" };
    if (password !== data.get("confirmPassword")) return { error: "passwordMismatch" };
  }

  if (action === "verify" || action === "reset") {
    const store = await cookies();
    const grant = readEmailGrant(store.get(emailTokenCookie)?.value);
    const isRecovery = action === "reset";
    const continueExistingSession = async () => {
      if (isRecovery) return;
      const { data: { user } } = await client.auth.getUser();
      if (user?.email_confirmed_at) redirect(destination);
    };
    if (!grant) await continueExistingSession();
    if (!grant || (grant.flow === "recovery") !== isRecovery) return { error: "linkExpired" };
    const verification = grant.method === "hash"
      ? await client.auth.verifyOtp({ token_hash: grant.credential, type: isRecovery ? "recovery" : "email" })
      : await client.auth.exchangeCodeForSession(grant.credential, { flowId: grant.flowId });
    store.set(emailTokenCookie, "", { ...authCookies(config.secure), maxAge: 0 });
    if (verification.error || !verification.data.session) {
      await continueExistingSession();
      const error = verification.error?.code === "pkce_code_verifier_not_found" ? "emailBrowserMismatch" : "linkExpired";
      if (isRecovery) redirect(queryPath(authPath(locale, routes.resetPassword), { status: error, returnTo: destination }));
      return { error };
    }
    if (grant.method === "code") {
      // The PKCE response includes this field at runtime, though AuthTokenResponse omits it.
      const redirectType = "redirectType" in verification.data ? verification.data.redirectType : undefined;
      if (redirectType === undefined || (redirectType === "recovery") !== isRecovery) {
        await client.auth.signOut({ scope: "local" });
        if (isRecovery) redirect(queryPath(authPath(locale, routes.resetPassword), { status: "linkExpired", returnTo: destination }));
        return { error: "linkExpired" };
      }
    }
    if (action === "verify") {
      const accountPath = authPath(locale, routes.account);
      redirect(destination === accountPath ? queryPath(accountPath, { status: "emailVerified" }) : destination);
    }
    const updated = await client.auth.updateUser({ password });
    await client.auth.signOut({ scope: "local" });
    if (updated.error) return { error: authError(updated.error) };
    redirect(queryPath(signIn, { status: "passwordUpdated", returnTo: destination }));
  }

  const email = String(data.get("email") ?? "").trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "invalidEmail", email };

  if (action === "signIn") {
    const result = await client.auth.signInWithPassword({ email, password });
    if (result.error) return { error: authError(result.error), email };
    if (!result.data.session) return { error: "requestFailed", email };
    redirect(destination);
  }

  if (action === "signUp") {
    const result = await client.auth.signUp({ email, password, options: { emailRedirectTo: tokenUrl("confirmation") } });
    if (result.error?.code === "user_already_exists") return { success: "checkEmail", email };
    if (result.error) return { error: authError(result.error), email };
    if (result.data.session) {
      // A disabled verification policy must not silently become an authenticated registration.
      await client.auth.signOut({ scope: "local" });
      return { error: "unavailable", email };
    }
    return { success: "checkEmail", email };
  }

  if (action === "resend") {
    const result = await client.auth.resend({ type: "signup", email, options: { emailRedirectTo: tokenUrl("confirmation") } });
    if (result.error?.status === 429) return { error: "rateLimited", email };
    if (result.error && !["user_not_found", "email_address_not_authorized"].includes(result.error.code ?? "")) {
      return { error: authError(result.error), email };
    }
    return { success: "checkEmail", email };
  }

  const recovery = await client.auth.resetPasswordForEmail(email, { redirectTo: tokenUrl("recovery") });
  if (recovery.error) return { error: authError(recovery.error), email };
  return { success: "recoverySent", email };
}

export async function logout(locale: AuthLocale) {
  const client = await authClient(true);
  if (client) {
    const result = await client.auth.signOut({ scope: "local" });
    if (result.error) redirect(queryPath(authPath(locale, routes.account), { status: "signOutFailed" }));
  }
  redirect(queryPath(authPath(locale, routes.signIn), { status: "signedOut" }));
}
