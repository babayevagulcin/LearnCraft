import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { logout } from "@/lib/auth/actions";
import { authPath, queryPath } from "@/lib/auth/paths";
import { authAccount } from "@/lib/auth/session";
import { DashboardPanel, dashboardTabs } from "@/components/learner/dashboard-panel";
import { Suspense } from "react";
import "@/components/auth/auth.css";
import "@/components/learner/learner.css";

export default async function AccountPage({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ status?: string; tab?: string; page?: string }>;
}) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const tab = dashboardTabs.find((item) => item === query.tab) ?? "profile";
  const page = /^\d{1,5}$/.test(query.page ?? "") ? Math.max(1, Number(query.page)) : 1;
  const account = await authAccount();
  if (!account) redirect(queryPath(authPath(locale, routes.signIn), {
    returnTo: queryPath(authPath(locale, routes.account), { tab, ...(page > 1 ? { page: String(page) } : {}) }),
  }));
  const [t, learner] = await Promise.all([
    getTranslations({ locale, namespace: "Auth" }), getTranslations({ locale, namespace: "Learner" }),
  ]);
  const instructor = await getTranslations({ locale, namespace: "Instructor" });
  const admin = await getTranslations({ locale, namespace: "Admin" });
  return (
    <section className="site-container learner-dashboard" aria-labelledby="account-heading">
      <div className="auth-panel auth-account learner-overview">
        <h1 id="account-heading">{t("account.title")}</h1>
        <p className="auth-description">{account.user.email}</p>
        <ul className="auth-roles" aria-label={t("account.roles")}>
          {account.roles.map((role) => <li key={role}>{t(`account.role.${role}`)}</li>)}
        </ul>
        {query.status === "accessDenied" || query.status === "signOutFailed" ?
          <p role="alert" className="auth-notice auth-error">{t(`notices.${query.status}`)}</p> : null}
        {query.status === "emailVerified" ? <p role="status" className="auth-notice">{t("notices.emailVerified")}</p> : null}
        <div className="auth-links">
          {account.roles.includes("admin") && <Link className="auth-link" href={routes.admin}>{admin("title")}</Link>}
          {account.roles.includes("instructor")
            ? <Link className="auth-link" href={routes.instructorAccount}>{instructor("dashboard")}</Link>
            : <Link className="auth-link" href={routes.instructorApply}>{instructor("apply")}</Link>}
          <Link className="auth-link" href={routes.explore}>{t("account.explore")}</Link>
        </div>
        <form className="auth-form" action={logout.bind(null, locale)}>
          <button className="button button-primary auth-submit" type="submit">{t("account.signOut")}</button>
        </form>
      </div>
      <div className="learner-content">
        <nav className="learner-nav" aria-label={learner("navigation")}>
          {dashboardTabs.map((item) => <Link className="auth-link" key={item} aria-current={tab === item ? "page" : undefined}
            href={{ pathname: routes.account, query: { tab: item } }}>{learner(`tabs.${item}`)}</Link>)}
        </nav>
        <div className="auth-panel learner-panel" aria-labelledby="learner-panel-heading">
          <h2 id="learner-panel-heading">{learner(`tabs.${tab}`)}</h2>
          <Suspense key={`${tab}-${page}`} fallback={<p className="auth-description" role="status">{learner("loading")}</p>}>
            <DashboardPanel tab={tab} account={account} locale={locale} page={page} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
