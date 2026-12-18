import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { authPath, queryPath } from "@/lib/auth/paths";
import { authAccount } from "@/lib/auth/session";
import { instructorSession, instructorTabs } from "@/lib/instructor/data";
import { InstructorPanel } from "@/components/instructor/panel";
import "@/components/auth/auth.css";
import "@/components/learner/learner.css";
import "@/components/instructor/instructor.css";

export default async function InstructorAccountPage({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tab?: string; listing?: string; preview?: string; page?: string }>;
}) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const account = await authAccount();
  if (!account) redirect(queryPath(authPath(locale, routes.signIn), { returnTo: authPath(locale, routes.instructorAccount) }));
  if (!account.roles.includes("instructor")) redirect(authPath(locale, routes.instructorApply));
  const session = await instructorSession();
  if (!session) redirect(authPath(locale, routes.instructorApply));
  const tab = instructorTabs.find((item) => item === query.tab) ?? "overview";
  const t = await getTranslations("Instructor");
  const page = /^\d{1,5}$/.test(query.page ?? "") ? Math.max(1, Number(query.page)) : 1;
  return <section className="site-container instructor-dashboard" aria-labelledby="instructor-heading">
    <div className="instructor-heading">
      <div><h1 id="instructor-heading">{t("dashboard")}</h1><p className="auth-description">{session.profile.name}</p></div>
      <Link className="auth-link" href={routes.account}>{t("learnerAccount")}</Link>
    </div>
    <nav className="learner-nav" aria-label={t("dashboard")}>
      {instructorTabs.map((item) => <Link key={item} className="auth-link" aria-current={item === tab ? "page" : undefined}
        href={{ pathname: routes.instructorAccount, query: { tab: item } }}>{t(`tabs.${item}`)}</Link>)}
    </nav>
    <div className="auth-panel learner-panel">
      <h2>{t(`tabs.${tab}`)}</h2>
      <Suspense key={`${tab}-${page}-${query.listing}-${query.preview}`} fallback={<p role="status">{t("working")}</p>}>
        <InstructorPanel locale={locale} session={session} tab={tab} listing={query.listing} preview={query.preview === "1"} page={page} />
      </Suspense>
    </div>
  </section>;
}
