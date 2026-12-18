import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { CategorySection } from "@/components/home/category-section";
import { CraftMarquee } from "@/components/home/craft-marquee";
import { FeaturedCourses } from "@/components/home/featured-courses";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { InstructorCta } from "@/components/home/instructor-cta";
import { Instructors } from "@/components/home/instructors";
import { Workshops } from "@/components/home/workshops";
import { ScrollRevealObserver } from "@/components/ui/scroll-reveal-observer";
import { routing } from "@/i18n/routing";
import { catalogInstructors, catalogReference, courseView, developmentCatalog, developmentCatalogEnabled, workshopViews } from "@/lib/supabase/catalog-runtime";
import "@/components/home/home-editorial.css";
import "@/components/ui/scroll-reveal.css";

async function loadHome(locale: (typeof routing.locales)[number]) {
  const [repository, reference] = await Promise.all([developmentCatalog(), catalogReference(locale)]);
  const now = new Date();
  const [courses, workshops, instructors, stats] = await Promise.all([
    repository.browse({ locale, kind: "course", limit: 4 }),
    repository.browse({ locale, kind: "workshop", startsFrom: now.toISOString(), sort: "soonest", limit: 2 }),
    catalogInstructors(repository, reference, locale, { limit: 2 }),
    repository.statistics(),
  ]);
  return {
    categories: reference.categories.filter((item) => item.onHome),
    courses: await Promise.all(courses.listings.map((row) => courseView(row, reference))),
    workshops: await workshopViews(workshops.listings, reference, now),
    instructors, stats,
  };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  let statisticsSection = null;
  const database = developmentCatalogEnabled() ? await loadHome(locale) : null;
  if (database) {
    const { StatisticsSection } = await import("@/components/home/statistics-section");
    statisticsSection = <StatisticsSection demo exact statistics={[
      { id: "activeCourses", value: database.stats.courses },
      { id: "instructors", value: database.stats.instructors },
      { id: "creativeCategories", value: database.stats.categories },
      { id: "learners", value: database.stats.learners },
    ]} />;
  } else if (process.env.NODE_ENV === "development") {
    const [{ StatisticsSection }, { demoStatistics }] = await Promise.all([
      import("@/components/home/statistics-section"),
      import("@/data/demo-statistics"),
    ]);
    statisticsSection = <StatisticsSection statistics={demoStatistics} demo />;
  }

  const runtime = await getTranslations("CatalogRuntime");
  return (
    <div className="home-page">
      <Hero />
      <CraftMarquee />
      {statisticsSection}
      {(!database || database.categories.length > 0) && <CategorySection items={database?.categories} />}
      {(!database || database.courses.length > 0) && <FeaturedCourses listings={database?.courses} />}
      {(!database || database.workshops.length > 0) && <Workshops items={database?.workshops} />}
      {database && database.courses.length === 0 && database.workshops.length === 0 && <p className="site-container py-8">{runtime("empty")}</p>}
      <HowItWorks />
      {(!database || database.instructors.length > 0) && <Instructors items={database?.instructors} />}
      <InstructorCta />
      <ScrollRevealObserver selector=".home-page [data-scroll-reveal], .site-footer [data-scroll-reveal]" />
    </div>
  );
}
