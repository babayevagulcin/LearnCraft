"use client";

import { useTranslations } from "next-intl";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";

export default function CourseError({ reset }: { reset: () => void }) {
  const t = useTranslations("CourseDetails");
  return (
    <section className="site-container course-state">
      <h1>{t("errorTitle")}</h1>
      <p>{t("errorDescription")}</p>
      <div className="course-state-actions">
        <button type="button" className="button button-primary" onClick={reset}>{t("retry")}</button>
        <Link className="button button-outline" href={routes.explore}>{t("explore")}</Link>
      </div>
    </section>
  );
}
