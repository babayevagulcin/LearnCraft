import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { CategorySection } from "@/components/home/category-section";
import { FeaturedCourses } from "@/components/home/featured-courses";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { InstructorCta } from "@/components/home/instructor-cta";
import { Instructors } from "@/components/home/instructors";
import { Workshops } from "@/components/home/workshops";
import { ScrollRevealObserver } from "@/components/ui/scroll-reveal-observer";
import { routing } from "@/i18n/routing";
import "@/components/home/home-editorial.css";
import "@/components/ui/scroll-reveal.css";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  let statisticsSection = null;
  if (process.env.NODE_ENV === "development") {
    const [{ StatisticsSection }, { demoStatistics }] = await Promise.all([
      import("@/components/home/statistics-section"),
      import("@/data/demo-statistics"),
    ]);
    statisticsSection = <StatisticsSection statistics={demoStatistics} demo />;
  }

  return (
    <div className="home-page">
      <Hero />
      {statisticsSection}
      <CategorySection />
      <FeaturedCourses />
      <Workshops />
      <HowItWorks />
      <Instructors />
      <InstructorCta />
      <ScrollRevealObserver selector=".home-page [data-scroll-reveal], .site-footer [data-scroll-reveal]" />
    </div>
  );
}
