import Image from "next/image";
import { cookies } from "next/headers";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { developmentAuthConfig } from "@/lib/auth/config";
import { emailTokenCookie, readEmailGrant, type AuthMode } from "@/lib/auth/flow";
import { returnPath } from "@/lib/auth/paths";
import { authClient } from "@/lib/auth/session";
import { AuthForm } from "./auth-form";
import "./auth.css";

type AuthPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export function authPage(mode: AuthMode) {
  return async function AuthPage({ params, searchParams }: AuthPageProps) {
    const [{ locale }, query] = await Promise.all([params, searchParams]);
    if (!hasLocale(routing.locales, locale)) notFound();
    setRequestLocale(locale);
    const t = await getTranslations({ locale, namespace: "Auth" });
    const config = developmentAuthConfig();
    const returnTo = returnPath(locale, typeof query.returnTo === "string" ? query.returnTo : null);
    const status = (["signedOut", "passwordUpdated", "callbackFailed", "linkExpired"] as const).find((value) => value === query.status);
    const recoveryBrowserMismatch = mode === "reset" && query.status === "emailBrowserMismatch";
    const storedToken = mode === "verify" || mode === "reset" ? (await cookies()).get(emailTokenCookie)?.value : undefined;
    const hasToken = readEmailGrant(storedToken)?.flow === (mode === "verify" ? "confirmation" : "recovery");
    if (config && ((!status && (mode === "signIn" || mode === "signUp")) || (mode === "verify" && !hasToken))) {
      const client = await authClient();
      const session = await client?.auth.getUser();
      const user = session?.data.user;
      if (user && (mode !== "verify" || user.email_confirmed_at)) redirect(returnTo);
    }

    return (
      <section className="site-container auth-shell" aria-labelledby="auth-heading">
        <div className="auth-panel">
          <h1 id="auth-heading">{t(`pages.${mode}.title`)}</h1>
          <p className="auth-description">{t(`pages.${mode}.description`)}</p>
          {status ? <p className="auth-notice" role="status">{t(`notices.${status}`)}</p> : null}
          {recoveryBrowserMismatch ? <p className="auth-notice auth-error" role="alert">{t("errors.emailBrowserMismatch")}</p> : null}
          {config ? <AuthForm mode={mode} locale={locale} returnTo={returnTo} hasToken={hasToken} /> :
            <p className="auth-notice" role="status">{t("errors.unavailable")}</p>}
          {config && mode === "reset" && !hasToken && !status && !recoveryBrowserMismatch ? <p className="auth-notice">{t("notices.linkExpired")}</p> : null}
          <div className="auth-links">
            {mode === "signIn" ? <>
              <Link className="auth-link" href={{ pathname: routes.forgotPassword, query: { returnTo } }}>{t("forgotLink")}</Link>
              <Link className="auth-link" href={{ pathname: routes.signUp, query: { returnTo } }}>{t("signUpLink")}</Link>
            </> : <Link className="auth-link" href={{ pathname: routes.signIn, query: { returnTo } }}>{t("signInLink")}</Link>}
            {mode === "reset" ? <Link className="auth-link" href={{ pathname: routes.forgotPassword, query: { returnTo } }}>{t("requestLink")}</Link> : null}
          </div>
        </div>
        <div className="auth-photo" aria-hidden="true">
          <Image src="/images/ceramics.webp" alt="" fill sizes="(max-width: 759px) 1px, 44vw" />
        </div>
      </section>
    );
  };
}
