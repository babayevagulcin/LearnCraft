import { useTranslations } from "next-intl";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";

export default function LocalizedNotFound() {
  const t = useTranslations("NotFound");

  return (
    <section className="site-container not-found">
      <h1>{t("title")}</h1>
      <p>{t("description")}</p>
      <Link href={routes.home} className="button button-primary">{t("home")}</Link>
    </section>
  );
}
