import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { authPath, queryPath } from "@/lib/auth/paths";
import { authAccount } from "@/lib/auth/session";
import { adminSections, adminStatuses } from "@/lib/admin/data";
import { AdminPanel } from "@/components/admin/panel";
import "@/components/auth/auth.css";
import "@/components/learner/learner.css";
import "@/components/instructor/instructor.css";
import "@/components/admin/admin.css";

export default async function AdminPage({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tab?: string; q?: string; status?: string; sort?: string; kind?: string; page?: string }>;
}) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const account = await authAccount();
  if (!account) redirect(queryPath(authPath(locale, routes.signIn), { returnTo: authPath(locale, routes.admin) }));
  if (!account.roles.includes("admin")) notFound();
  const tab = adminSections.find((item) => item === query.tab) ?? "overview";
  const state = adminStatuses[tab].find((item) => item === query.status) ?? "";
  const kind = (tab === "listings" || tab === "instructorApplications" || tab === "instructors")
    && ["course", "workshop", "individual", "center"].some((value) => value === query.kind) ? String(query.kind) : "";
  const sort = query.sort === "oldest" || query.sort === "title" ? query.sort : "latest";
  const q = typeof query.q === "string" ? query.q.trim().slice(0, 100) : "";
  const page = /^\d{1,5}$/.test(query.page ?? "") ? Math.min(10000, Math.max(1, Number(query.page))) : 1;
  const t = await getTranslations("Admin");
  return <section className="site-container instructor-dashboard admin-dashboard">
    <header className="instructor-heading"><h1>{t("title")}</h1><Link className="auth-link" href={routes.account}>{t("account")}</Link></header>
    <nav aria-label={t("title")} className="learner-nav">
      {adminSections.map((item) => <Link key={item} aria-current={tab === item ? "page" : undefined}
        className="auth-link" href={{ pathname: routes.admin, query: { tab: item } }}>{t(`tabs.${item}`)}</Link>)}
    </nav>
    <div className="auth-panel learner-panel">
      <h2>{t(`tabs.${tab}`)}</h2>
      <Suspense key={JSON.stringify([tab, q, state, sort, kind, page])} fallback={<p role="status">{t("loading")}</p>}>
        <AdminPanel account={account} locale={locale} tab={tab} q={q} state={state} sort={sort} kind={kind} page={page} />
      </Suspense>
    </div>
  </section>;
}
