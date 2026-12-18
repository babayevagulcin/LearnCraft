"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useActionState, useState, type FormEvent, type ReactNode } from "react";
import type { InstructorResult } from "@/lib/instructor/actions";

export type InstructorAction = (previous: InstructorResult, form: FormData) => Promise<InstructorResult>;

export function InstructorForm({ children, action, label, compact = false }: {
  children?: ReactNode; action: InstructorAction; label: string; compact?: boolean;
}) {
  const [state, submit, pending] = useActionState(action, {});
  const t = useTranslations("Instructor");
  return <form className={compact ? "instructor-inline" : "auth-form"} action={submit} aria-busy={pending}>
    {children}
    <button disabled={pending} type="submit" className="button button-primary">{pending ? t("working") : label}</button>
    {state.result && <p className="auth-notice" role={state.result === "saved" || state.result === "submitted" ? "status" : "alert"}>
      {t(`result.${state.result}`)}
    </p>}
  </form>;
}

export function ImageUpload({ id }: { id: string }) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<"saved" | "failed" | "imageInvalid" | "imageLimit">();
  const t = useTranslations("Instructor");
  const router = useRouter();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    data.set("listing", id);
    setBusy(true);
    try {
      const response = await fetch("/api/instructor/images", { method: "POST", body: data });
      const { result } = await response.json();
      setStatus(response.ok ? "saved" : result === "imageInvalid" || result === "imageLimit" ? result : "failed");
      if (response.ok) {
        form.reset();
        router.refresh();
      }
    } catch {
      setStatus("failed");
    } finally {
      setBusy(false);
    }
  }
  return <form className="auth-form" onSubmit={submit} aria-busy={busy}>
    <label>{t("fields.image")}<input type="file" name="image" accept="image/jpeg,image/png,image/webp" required /></label>
    <label>{t("fields.alt")}<input name="alt" required maxLength={180} /></label>
    <button type="submit" disabled={busy} className="button button-outline">{t(busy ? "working" : "upload")}</button>
    {status && <p role={status === "saved" ? "status" : "alert"} className="auth-notice">{t(`result.${status}`)}</p>}
  </form>;
}
