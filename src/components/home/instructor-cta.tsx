import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { routes } from "@/config/routes";
import { teachingImage } from "@/data/home";
import { Link } from "@/i18n/navigation";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

export function InstructorCta() {
  const t = useTranslations("Teaching");

  return (
    <section className="teaching-section site-container" aria-labelledby="teaching-title">
      <ScrollReveal className="teaching-panel">
        <div className="teaching-copy">
          <h2 id="teaching-title">{t("title")}</h2>
          <p>{t("description")}</p>
          <Link className="button button-cta teaching-button" href={routes.instructorApply}>
            {t("cta")} <ArrowRight className="button-arrow" aria-hidden="true" size={17} />
          </Link>
        </div>
        <div className="teaching-photo">
          <Image
            src={teachingImage}
            alt=""
            fill
            sizes="(min-width: 1440px) 560px, (min-width: 831px) 42vw, 87vw"
          />
        </div>
      </ScrollReveal>
    </section>
  );
}
