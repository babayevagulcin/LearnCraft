import Image from "next/image";
import { useTranslations } from "next-intl";
import { instructors, type Instructor } from "@/data/home";
import { Link } from "@/i18n/navigation";
import { StaggerContainer, StaggerItem } from "@/components/ui/scroll-reveal";
import { SectionHeading } from "./section-heading";

export function InstructorCard({ instructor, href }: { instructor: Instructor; href?: string }) {
  const t = useTranslations("Instructors");
  const category = useTranslations("Categories");

  return (
    <article className="instructor-card">
      <div className="instructor-photo card-photo">
        <Image
          src={instructor.portrait}
          alt=""
          fill
          sizes="(min-width: 1440px) 268px, (min-width: 1100px) 24vw, (min-width: 641px) 46vw, 94vw"
        />
      </div>
      <div className="instructor-copy">
        <p className="editorial-label">{category(instructor.specialty)}</p>
        <h3>{href ? <Link className="instructor-link" href={href}>{instructor.name}</Link> : instructor.name}</h3>
        <p>{t(instructor.id)}</p>
      </div>
    </article>
  );
}

export function Instructors() {
  const t = useTranslations("Instructors");

  return (
    <section className="instructors-section site-container" aria-labelledby="instructors-title">
      <SectionHeading id="instructors-title" title={t("title")} description={t("description")} />
      <StaggerContainer className="instructor-grid">
        {instructors.map((instructor) => (
          <StaggerItem key={instructor.id}>
            <InstructorCard instructor={instructor} />
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  );
}
