"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { createContext, useContext, useRef, useState, type FormEvent, type ReactNode } from "react";
import { applicationFields, checkApplicationAccess, validateApplication } from "@/lib/course-application";
import { CourseDialog } from "./course-dialog";

const ApplicationTrigger = createContext<(button: HTMLButtonElement) => void>(() => {});
type Field = (typeof applicationFields)[number];

export function CourseApplyButton() {
  const open = useContext(ApplicationTrigger);
  const t = useTranslations("CourseDetails");
  return <button type="button" className="button button-cta button-primary course-apply" onClick={(event) => open(event.currentTarget)}>{t("apply")}<ArrowRight size={18} className="button-arrow" aria-hidden="true" /></button>;
}

export function CourseApplicationProvider({ children, signInHref }: { children: ReactNode; signInHref: string }) {
  const t = useTranslations("CourseDetails");
  const router = useRouter();
  const opener = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [errors, setErrors] = useState<Field[]>([]);
  const [status, setStatus] = useState<"idle" | "pending" | "unavailable" | "submitted">("idle");

  function openApplication(button: HTMLButtonElement) {
    opener.current = button;
    setErrors([]);
    setStatus("idle");
    setOpen(true);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "pending" || status === "submitted") return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const issues = validateApplication({
      name: String(fields.get("name") ?? ""),
      email: String(fields.get("email") ?? ""),
      phone: String(fields.get("phone") ?? ""),
      message: String(fields.get("message") ?? ""),
      consent: String(fields.get("consent") ?? ""),
    });
    const invalid = applicationFields.filter((field) => issues[field]);
    setErrors(invalid);
    setStatus("idle");
    if (invalid.length) {
      (form.elements.namedItem(invalid[0]) as HTMLElement | null)?.focus();
      return;
    }

    setStatus("pending");
    try {
      const result = await checkApplicationAccess();
      if (result === "signInRequired") {
        router.push(signInHref);
        return;
      }
      setStatus(result);
    } catch {
      setStatus("unavailable");
    }
  }

  function errorProps(field: Field) {
    return { "aria-invalid": errors.includes(field) || undefined, "aria-describedby": errors.includes(field) ? `course-error-${field}` : undefined };
  }

  function error(field: Field) {
    return errors.includes(field) && <small id={`course-error-${field}`}>{t(`errors.${field}`)}</small>;
  }

  return (
    <ApplicationTrigger.Provider value={openApplication}>
      {children}
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <CourseDialog title={t("apply")} description={t("applicationNote")} onCloseAutoFocus={(event) => {
          event.preventDefault();
          opener.current?.focus();
        }}>
          <p><a href={signInHref}>{t("signIn")}</a></p>
          <form className="course-application-form" onSubmit={submit} noValidate aria-busy={status === "pending"}>
            <label>{t("name")}<input name="name" autoComplete="name" required {...errorProps("name")} />{error("name")}</label>
            <label>{t("email")}<input name="email" type="email" autoComplete="email" required {...errorProps("email")} />{error("email")}</label>
            <label>{t("phone")}<input name="phone" type="tel" autoComplete="tel" required {...errorProps("phone")} />{error("phone")}</label>
            <label>{t("message")}<textarea name="message" rows={2} maxLength={1000} {...errorProps("message")} />{error("message")}</label>
            <label className="course-consent"><input name="consent" type="checkbox" required {...errorProps("consent")} /><span>{t("consent")}{error("consent")}</span></label>
            {errors.length > 0 && <p role="alert">{t("invalidHeading")}</p>}
            {status !== "idle" && <p role={status === "unavailable" ? "alert" : "status"}>{t(status)}</p>}
            <button type="submit" disabled={status === "pending" || status === "submitted"} className="button button-cta button-primary">{t("signIn")}<ArrowRight size={18} className="button-arrow" aria-hidden="true" /></button>
          </form>
        </CourseDialog>
      </Dialog.Root>
    </ApplicationTrigger.Provider>
  );
}
