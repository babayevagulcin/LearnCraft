import { useTranslations } from "next-intl";
import "./category-detail.css";

export default function LoadingCategory() {
  const t = useTranslations("CategoryDetails");

  return (
    <section className="site-container category-detail-loading" role="status" aria-busy="true">
      <h1>{t("loading")}</h1>
      <div className="category-detail-loading-image" aria-hidden="true" />
    </section>
  );
}
