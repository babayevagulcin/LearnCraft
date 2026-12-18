"use client";

import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import { performAuth } from "@/lib/auth/actions";
import type { AuthAction, AuthMode, AuthState } from "@/lib/auth/flow";
import type { AuthLocale } from "@/lib/auth/paths";

const initial: AuthState = {};

export function AuthForm({ mode, locale, returnTo, hasToken }: {
  mode: AuthMode; locale: AuthLocale; returnTo: string; hasToken: boolean;
}) {
  const t = useTranslations("Auth");
  const action: AuthAction = mode === "verify" && !hasToken ? "resend" : mode;
  const [state, submit, pending] = useActionState(performAuth.bind(null, action, locale, returnTo), initial);
  const [googleState, startGoogle, googlePending] = useActionState(performAuth.bind(null, "google", locale, returnTo), initial);
  const hasPassword = mode === "signIn" || mode === "signUp" || mode === "reset";
  const createPassword = mode === "signUp" || mode === "reset";
  const hasEmail = mode !== "reset" && action !== "verify";
  const credentials = mode === "signIn" || mode === "signUp";
  const invalidEmail = state.error === "invalidEmail";
  const invalidPassword = state.error === "requiredPassword" || state.error === "weakPassword";
  const mismatch = state.error === "passwordMismatch";

  if (mode === "reset" && !hasToken) return null;

  return (
    <>
      <form action={submit} className="auth-form" aria-busy={pending}>
        {hasEmail ? <label>
          {t("email")}
          <input name="email" type="email" inputMode="email" autoComplete="email" required maxLength={254}
            defaultValue={state.email} aria-invalid={invalidEmail || undefined} aria-describedby={invalidEmail ? "auth-error" : undefined} />
        </label> : null}
        {hasPassword ? <label>
          {t("password")}
          <input name="password" type="password" autoComplete={createPassword ? "new-password" : "current-password"}
            required minLength={createPassword ? 8 : undefined} maxLength={createPassword ? 72 : 1024}
            aria-invalid={invalidPassword || undefined} aria-describedby={invalidPassword ? "auth-error" : createPassword ? "password-hint" : undefined} />
        </label> : null}
        {createPassword ? <>
          <p id="password-hint" className="auth-hint">{t("passwordHint")}</p>
          <label>
            {t("confirmPassword")}
            <input name="confirmPassword" type="password" autoComplete="new-password" required minLength={8} maxLength={72}
              aria-invalid={mismatch || undefined} aria-describedby={mismatch ? "auth-error" : undefined} />
          </label>
        </> : null}
        {state.error ? <p className="auth-notice auth-error" role="alert" id="auth-error">{t(`errors.${state.error}`)}</p> : null}
        {state.success ? <p className="auth-notice" role="status">{t(`notices.${state.success}`)}</p> : null}
        {state.error === "emailNotConfirmed" || (state.success === "checkEmail" && action === "signUp") ?
          <Link className="auth-link" href={{ pathname: routes.verifyEmail, query: { returnTo } }}>{t("resendLink")}</Link> : null}
        <button className="button button-primary auth-submit" type="submit" disabled={pending || googlePending}>
          {pending ? t("working") : t(`actions.${action}`)}
          <ArrowRight className="button-arrow" size={17} aria-hidden="true" />
        </button>
      </form>
      {credentials ? <form action={startGoogle} className="auth-google" aria-busy={googlePending}>
        <button className="button button-outline auth-submit" type="submit" disabled={pending || googlePending}>
          {googlePending ? t("working") : t("actions.google")}
        </button>
        {googleState.error ? <p className="auth-notice auth-error" role="alert">{t(`errors.${googleState.error}`)}</p> : null}
      </form> : null}
    </>
  );
}
