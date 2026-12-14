import { Clock3, MapPin, Signal, UserRound, Video } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { routes } from "@/config/routes";
import type { Course } from "@/data/home";
import { Link } from "@/i18n/navigation";
import { FavoriteButton } from "./favorite-button";

export function CourseCard({
  course,
  sizes = "(min-width: 1400px) 304px, (min-width: 1040px) 25vw, (min-width: 560px) 48vw, 94vw",
}: { course: Course; sizes?: string }) {
  const t = useTranslations("Courses");
  const category = useTranslations("Categories");
  const title = t(course.id);
  const LocationIcon = course.location === "online" ? Video : MapPin;

  return (
    <article className="course-card">
      <div className="course-photo card-photo">
        <Image
          src={course.image}
          alt=""
          fill
          sizes={sizes}
        />
      </div>
      <FavoriteButton title={title} />
      <div className="course-body">
        <p className="course-category">{category(course.category)}</p>
        <h3>
          <Link className="course-link" href={`${routes.courses}/${course.slug}`}>
            {title}
          </Link>
        </h3>
        <p className="course-instructor"><UserRound size={15} aria-hidden="true" />{course.instructor}</p>
        <ul className="course-details">
          <li><LocationIcon size={15} aria-hidden="true" />{t(course.location)}</li>
          <li><Signal size={15} aria-hidden="true" />{t(course.level)}</li>
          <li><Clock3 size={15} aria-hidden="true" />{t("duration", { weeks: course.weeks })}</li>
        </ul>
        <p className="course-price">
          {course.priceAzn === 0 ? t("free") : t("price", { amount: course.priceAzn })}
        </p>
      </div>
    </article>
  );
}
