import { useTranslations } from "next-intl";
import { routes } from "@/config/routes";
import type { CourseView } from "@/lib/supabase/catalog-runtime";
import { featuredCourses, type Course } from "@/data/home";
import { StaggerContainer, StaggerItem } from "@/components/ui/scroll-reveal";
import { CourseCard } from "./course-card";
import { SectionHeading } from "./section-heading";

export function FeaturedCourses({ listings = featuredCourses }: { listings?: readonly (Course | CourseView)[] }) {
  const t = useTranslations("Courses");

  return (
    <section className="featured-section" aria-labelledby="featured-title">
      <div className="site-container">
        <SectionHeading
          id="featured-title"
          title={t("title")}
          description={t("description")}
          href={routes.explore}
          linkLabel={t("viewAll")}
        />
        <StaggerContainer className="course-grid">
          {listings.map((course) => (
            <StaggerItem key={course.id}><CourseCard course={course} /></StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
