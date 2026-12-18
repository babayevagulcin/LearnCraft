"use client";

import { useTranslations } from "next-intl";
import "../workshops.css";

export default function WorkshopError({ reset }: { reset: () => void }) {
  const t = useTranslations("WorkshopEvents");
  return (
    <section className="site-container event-loading">
      <div className="event-state">
        <h1>{t("errorTitle")}</h1>
        <p>{t("errorDescription")}</p>
        <button type="button" className="button button-primary" onClick={reset}>{t("retry")}</button>
      </div>
    </section>
  );
}
