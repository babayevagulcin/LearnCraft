import { useTranslations } from "next-intl";
import { routes } from "@/config/routes";
import { featuredCourses } from "@/data/home";
import { StaggerContainer, StaggerItem } from "@/components/ui/scroll-reveal";
import { CourseCard } from "./course-card";
import { SectionHeading } from "./section-heading";

export function FeaturedCourses() {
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
          {featuredCourses.map((course) => (
            <StaggerItem key={course.id}><CourseCard course={course} /></StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
