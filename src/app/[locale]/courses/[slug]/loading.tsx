import { getTranslations } from "next-intl/server";

export default async function CourseLoading() {
  const t = await getTranslations("CourseDetails");
  return <div className="site-container course-state" role="status">{t("loading")}</div>;
}
