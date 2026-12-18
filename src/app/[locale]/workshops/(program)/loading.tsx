import { useTranslations } from "next-intl";
import "../workshops.css";

export default function LoadingWorkshops() {
  const t = useTranslations("WorkshopEvents");
  return (
    <section className="site-container event-loading" role="status" aria-busy="true">
      <h1>{t("loading")}</h1>
      <div aria-hidden="true" />
    </section>
  );
}
