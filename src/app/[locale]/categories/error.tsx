"use client";

import { useTranslations } from "next-intl";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import "./categories.css";

export default function CategoriesError({ reset }: { reset: () => void }) {
  const t = useTranslations("CategoryDirectory");
  return (
    <section className="site-container directory-error">
      <div className="directory-state">
        <h1>{t("errorTitle")}</h1>
        <p>{t("errorDescription")}</p>
        <div className="directory-state-actions">
          <button type="button" className="button button-primary" onClick={reset}>{t("retry")}</button>
          <Link href={routes.explore} className="button button-outline">{t("ctaAction")}</Link>
        </div>
      </div>
    </section>
  );
}
