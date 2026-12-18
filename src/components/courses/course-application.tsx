"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { createContext, useContext, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { routes } from "@/config/routes";
import { applicationFields, readApplicationDraft, validateApplication, type ApplicationField } from "@/lib/course-application";
import { loadApplicationForm, submitTrainingApplication } from "@/lib/learner/actions";
import type { Database } from "@/lib/supabase/database.types";
import { CourseDialog } from "./course-dialog";

const ApplicationTrigger = createContext<{ open: (button: HTMLButtonElement) => void; available: boolean }>({ open: () => {}, available: false });
type Status = "loading" | "ready" | "pending" | "duplicate" | "submitted" | "unavailable" | "failed";

export function CourseApplyButton({ label }: { label?: string }) {
  const { open, available } = useContext(ApplicationTrigger);
  const t = useTranslations("CourseDetails");
  const learner = useTranslations("Learner");
  return (
    <button type="button" disabled={!available} className="button button-cta button-primary course-apply"
      onClick={(event) => open(event.currentTarget)}>
      {available ? label ?? t("apply") : learner("application.closed")}
      {available && <ArrowRight size={18} className="button-arrow" aria-hidden="true" />}
    </button>
  );
}

export function CourseApplicationProvider({ children, signInHref, label, listingId, acceptingApplications }: {
  children: ReactNode; signInHref: string; label: string; listingId?: string; acceptingApplications: boolean;
}) {
  const t = useTranslations("CourseDetails");
  const learner = useTranslations("Learner");
  const router = useRouter();
  const opener = useRef<HTMLButtonElement>(null);
  const attempt = useRef(0);
  const [open, setOpen] = useState(false);
  const [errors, setErrors] = useState<ApplicationField[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [contact, setContact] = useState<{ name: string; email: string; phone: string }>();
  const [existing, setExisting] = useState<Database["public"]["Enums"]["application_status"]>();

  function goToSignIn() {
    setOpen(false);
    router.push(signInHref);
  }

  async function openApplication(button: HTMLButtonElement) {
    if (!listingId) return;
    const current = ++attempt.current;
    opener.current = button;
    setErrors([]);
    setContact(undefined);
    setExisting(undefined);
    setStatus("loading");
    setOpen(true);
    try {
      const result = await loadApplicationForm(listingId);
      if (current !== attempt.current) return;
      if (result.status === "guest") return goToSignIn();
      if (result.status === "ready") setContact(result.contact);
      if (result.status === "duplicate") setExisting(result.applicationStatus);
      setStatus(result.status);
    } catch {
      if (current === attempt.current) setStatus("failed");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!listingId || status === "pending") return;
    const current = attempt.current;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const issues = validateApplication(readApplicationDraft(fields));
    const invalid = applicationFields.filter((field) => issues[field]);
    setErrors(invalid);
    if (invalid.length) {
      (form.elements.namedItem(invalid[0]) as HTMLElement | null)?.focus();
      return;
    }

    setStatus("pending");
    try {
      const result = await submitTrainingApplication(listingId, fields);
      if (current !== attempt.current) return;
      if (result === "signInRequired") return goToSignIn();
      setStatus(result === "invalid" ? "failed" : result);
    } catch {
      if (current === attempt.current) setStatus("failed");
    }
  }

  function errorProps(field: ApplicationField) {
    return { "aria-invalid": errors.includes(field) || undefined, "aria-describedby": errors.includes(field) ? `course-error-${field}` : undefined };
  }

  function error(field: ApplicationField) {
    return errors.includes(field) && <small id={`course-error-${field}`}>{t(`errors.${field}`)}</small>;
  }

  const showForm = contact && (status === "ready" || status === "pending" || status === "failed");
  return (
    <ApplicationTrigger.Provider value={{ open: openApplication, available: acceptingApplications }}>
      {children}
      <Dialog.Root open={open} onOpenChange={(next) => { if (!next) attempt.current += 1; setOpen(next); }}>
        <CourseDialog title={label} description={learner("application.note")} onCloseAutoFocus={(event) => {
          event.preventDefault();
          opener.current?.focus();
        }}>
          {showForm && <form className="course-application-form" onSubmit={submit} noValidate aria-busy={status === "pending"}>
            <label>{t("name")}<input name="name" autoComplete="name" required maxLength={100} defaultValue={contact.name} {...errorProps("name")} />{error("name")}</label>
            <label>{t("email")}<input name="email" type="email" autoComplete="email" required maxLength={254} defaultValue={contact.email} {...errorProps("email")} />{error("email")}</label>
            <label>{t("phone")}<input name="phone" type="tel" autoComplete="tel" required maxLength={32} defaultValue={contact.phone} {...errorProps("phone")} />{error("phone")}</label>
            <label>{t("message")}<textarea name="message" rows={2} maxLength={1000} {...errorProps("message")} />{error("message")}</label>
            <label className="course-consent"><input name="consent" type="checkbox" required {...errorProps("consent")} /><span>{t("consent")}{error("consent")}</span></label>
            {errors.length > 0 && <p role="alert">{t("invalidHeading")}</p>}
            <button type="submit" disabled={status === "pending"} className="button button-cta button-primary">
              {learner(status === "pending" ? "application.pending" : "application.submit")}
              <ArrowRight size={18} className="button-arrow" aria-hidden="true" />
            </button>
          </form>}
          {status !== "ready" && status !== "pending" && <p role={status === "failed" || status === "unavailable" ? "alert" : "status"}>
            {learner(`application.${status}`)}
            {existing ? ` ${learner(`status.${existing}`)}` : null}
          </p>}
          {(status === "submitted" || status === "duplicate") && <Link className="section-link"
            href={{ pathname: routes.account, query: { tab: "applications" } }}>{learner("tabs.applications")}</Link>}
        </CourseDialog>
      </Dialog.Root>
    </ApplicationTrigger.Provider>
  );
}
