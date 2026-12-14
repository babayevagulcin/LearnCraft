import { ArrowRight, Search } from "lucide-react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { routes } from "@/config/routes";
import { heroDetailImage, heroImage } from "@/data/home";
import { getPathname } from "@/i18n/navigation";

export function Hero() {
  const t = useTranslations("Hero");
  const locale = useLocale();

  return (
    <section className="hero site-container" aria-labelledby="hero-title">
      <div className="hero-copy motion-stagger">
        <p className="hero-eyebrow motion-stagger-item motion-fade-in">{t("eyebrow")}</p>
        <h1 id="hero-title" className="motion-stagger-item motion-fade-up">
          {t.rich("headline", { emphasis: (words) => <em>{words}</em> })}
        </h1>
        <p className="hero-description motion-stagger-item motion-fade-in">{t("description")}</p>
        <form
          className="hero-search motion-stagger-item motion-fade-in"
          role="search"
          action={getPathname({ href: routes.explore, locale })}
          method="get"
        >
          <div className="search-field">
            <Search size={19} aria-hidden="true" />
            <label className="sr-only" htmlFor="course-search">{t("search")}</label>
            <input id="course-search" type="search" name="q" placeholder={t("search")} />
          </div>
          <button className="button button-primary" type="submit">
            {t("cta")} <ArrowRight className="button-arrow" size={17} aria-hidden="true" />
          </button>
        </form>
      </div>
      <div className="hero-media motion-image-reveal">
        <div className="hero-photo">
          <Image
            src={heroImage}
            alt={t("image")}
            fill
            preload
            sizes="(min-width: 1440px) 640px, (min-width: 901px) 47vw, (min-width: 560px) 83vw, 95vw"
          />
        </div>
        <div className="hero-detail-photo">
          <Image
            src={heroDetailImage}
            alt=""
            fill
            sizes="(min-width: 901px) 144px, 88px"
          />
        </div>
        <svg className="hero-rays" viewBox="0 0 84 74" fill="none" aria-hidden="true">
          <path d="M9 35c1-10 3-19 7-27M26 42c8-12 17-21 28-28M39 53c11-5 23-8 35-8" />
        </svg>
        <svg className="hero-thread" viewBox="0 0 124 53" fill="none" aria-hidden="true">
          <path d="M3 9c18 23 47 33 76 32 14 0 26-3 41-9" />
          <path d="M19 11c17 15 41 21 58 20" strokeDasharray="1 5" />
        </svg>
      </div>
    </section>
  );
}
