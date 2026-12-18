"use client";

import { useTranslations } from "next-intl";
import { useActionState, type ReactNode } from "react";
import type { AdminMutation } from "@/lib/admin/actions";

export function AdminForm({ action, label, children }: {
  action: (state: AdminMutation, data: FormData) => Promise<AdminMutation>; label: string; children?: ReactNode;
}) {
  const [state, dispatch, pending] = useActionState(action, {});
  const t = useTranslations("Admin");
  return <form className="auth-form" action={dispatch} aria-busy={pending}>
    {children}
    <button type="submit" className="button button-primary" disabled={pending}>{pending ? t("loading") : label}</button>
    {state.result && <p className="auth-notice" role={state.result === "saved" ? "status" : "alert"}>{t(`result.${state.result}`)}</p>}
  </form>;
}
