"use client";

import { useTranslations } from "next-intl";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import "./category-detail.css";

export default function CategoryDetailError({ reset }: { reset: () => void }) {
  const t = useTranslations("CategoryDetails");

  return (
    <section className="site-container category-detail-error">
      <div className="category-detail-state">
        <h1>{t("errorTitle")}</h1>
        <p>{t("errorDescription")}</p>
        <div className="category-detail-actions">
          <button type="button" className="button button-primary" onClick={reset}>{t("retry")}</button>
          <Link href={routes.categories} className="button button-outline">{t("back")}</Link>
        </div>
      </div>
    </section>
  );
}
