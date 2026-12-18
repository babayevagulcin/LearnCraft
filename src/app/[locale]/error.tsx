"use client";

import { useTranslations } from "next-intl";

export default function CatalogError({ reset }: { reset: () => void }) {
  const t = useTranslations("CatalogRuntime");
  return (
    <section className="site-container py-12">
      <h1 className="font-editorial text-3xl">{t("errorTitle")}</h1>
      <p className="my-4 text-muted">{t("errorDescription")}</p>
      <button type="button" className="button button-primary" onClick={reset}>{t("retry")}</button>
    </section>
  );
}
