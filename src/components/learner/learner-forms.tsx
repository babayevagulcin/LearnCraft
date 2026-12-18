"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { markNotificationRead, saveProfile, withdrawApplication, type AccountMutation } from "@/lib/learner/actions";
import { Link } from "@/i18n/navigation";
import { routes } from "@/config/routes";

function Feedback({ state }: { state: AccountMutation }) {
  const t = useTranslations("Learner");
  if (!state.result) return null;
  return <p className="auth-notice" role={state.result === "success" ? "status" : "alert"}>
    {t(`feedback.${state.result}`)}
    {state.result === "expired" && <> <Link className="auth-link" href={{ pathname: routes.signIn, query: { returnTo: routes.account } }}>
      {t("signIn")}
    </Link></>}
  </p>;
}

export function ProfileForm({ contact }: { contact: { name: string; email: string; phone: string } }) {
  const [state, action, pending] = useActionState(saveProfile, {});
  const t = useTranslations("Learner");
  return <form action={action} className="auth-form learner-profile-form" aria-busy={pending}>
    <label>{t("profile.name")}<input name="name" autoComplete="name" required minLength={2} maxLength={100} defaultValue={contact.name} /></label>
    <label>{t("profile.email")}<input name="email" type="email" autoComplete="email" required maxLength={254} defaultValue={contact.email} /></label>
    <label>{t("profile.phone")}<input name="phone" type="tel" autoComplete="tel" maxLength={32} defaultValue={contact.phone} /></label>
    <p className="auth-hint">{t("profile.hint")}</p>
    <button className="button button-primary" type="submit" disabled={pending}>{t(pending ? "working" : "profile.save")}</button>
    <Feedback state={state} />
  </form>;
}

export function LearnerRowAction({ id, kind }: { id: string; kind: "withdraw" | "markRead" }) {
  const handler = kind === "withdraw" ? withdrawApplication : markNotificationRead;
  const [state, action, pending] = useActionState(handler.bind(null, id), {});
  const t = useTranslations("Learner");
  return <form action={action} className="learner-row-action" aria-busy={pending}>
    <button className="button button-outline" type="submit" disabled={pending || state.result === "success"}>
      {t(pending ? "working" : kind)}
    </button>
    <Feedback state={state} />
  </form>;
}
