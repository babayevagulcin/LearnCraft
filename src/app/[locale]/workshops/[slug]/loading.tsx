import { getTranslations } from "next-intl/server";

export default async function WorkshopLoading() {
  const t = await getTranslations("CatalogRuntime");
  return <p className="site-container py-12" role="status">{t("loading")}</p>;
}
