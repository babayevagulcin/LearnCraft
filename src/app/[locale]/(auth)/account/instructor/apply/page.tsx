import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { authPath, queryPath } from "@/lib/auth/paths";
import { authAccount } from "@/lib/auth/session";
import { instructorApplication } from "@/lib/instructor/actions";
import { InstructorForm } from "@/components/instructor/forms";
import "@/components/auth/auth.css";
import "@/components/instructor/instructor.css";

export default async function ApplyInstructorPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const account = await authAccount();
  if (!account) redirect(queryPath(authPath(locale, routes.signIn), { returnTo: authPath(locale, routes.instructorApply) }));
  const t = await getTranslations("Instructor");
  const application = await account.client.from("instructor_applications")
    .select("status,moderation_feedback").eq("applicant_id", account.user.id).order("created_at", { ascending: false }).limit(1).maybeSingle();
  const approved = account.roles.includes("instructor");
  return <section className="site-container auth-shell">
    <div className="auth-panel">
      <h1>{t("apply")}</h1><p className="auth-description">{t("applyDescription")}</p>
      {application.error ? <p role="alert" className="auth-notice">{t("result.failed")}</p> : <>
        {application.data && <div className="auth-notice" role="status">
          <strong>{t(`status.${application.data.status}`)}</strong>
          {application.data.moderation_feedback && <p>{application.data.moderation_feedback}</p>}
        </div>}
        {approved ? <Link className="auth-link" href={routes.instructorAccount}>{t("dashboard")}</Link>
          : (!application.data || application.data.status === "rejected") && <InstructorForm action={instructorApplication} label={t("submitApplication")}>
            <label>{t("fields.kind")}<select name="kind"><option value="individual">{t("individual")}</option><option value="center">{t("center")}</option></select></label>
            <label>{t("fields.name")}<input name="name" required minLength={2} maxLength={120} /></label>
            <label>{t("fields.statement")}<textarea name="statement" rows={5} required minLength={10} maxLength={4000} /></label>
          </InstructorForm>}
      </>}
      <Link className="auth-link" href={routes.account}>{t("learnerAccount")}</Link>
    </div>
  </section>;
}
