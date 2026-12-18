import { ArrowRight, ClipboardPenLine, Compass, Paintbrush } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routes } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import type { routing } from "@/i18n/routing";
import "./about.css";

type AboutProps = { params: Promise<{ locale: (typeof routing.locales)[number] }> };

export async function generateMetadata({ params }: AboutProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "About" });
  return { title: t("metaTitle"), description: t("description") };
}

const steps = [
  { key: "discover", Icon: Compass },
  { key: "apply", Icon: ClipboardPenLine },
  { key: "create", Icon: Paintbrush },
] as const;

export default async function AboutPage({ params }: AboutProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("About");
  const nav = await getTranslations("Navigation");

  return (
    <div className="about-page">
      <header className="site-container about-hero">
        <div>
          <p className="editorial-label">{nav("about")}</p>
          <h1>{t("title")}</h1>
          <p className="about-intro">{t("description")}</p>
          <Link className="button button-cta" href={routes.explore}>
            {t("explore")}<ArrowRight size={17} className="button-arrow" aria-hidden="true" />
          </Link>
        </div>
        <div className="about-hero-image">
          <Image src="/images/studio.webp" alt={t("heroAlt")} fill sizes="(min-width: 1440px) 690px, (min-width: 768px) 51vw, 94vw" preload />
        </div>
      </header>

      <section className="about-purpose" aria-label={nav("about")}>
        <div className="site-container about-purpose-grid">
          <div><h2>{t("mission.title")}</h2><p>{t("mission.body")}</p></div>
          <div><h2>{t("vision.title")}</h2><p>{t("vision.body")}</p></div>
        </div>
      </section>

      <section className="site-container about-process" aria-labelledby="about-process-title">
        <h2 id="about-process-title">{t("how.title")}</h2>
        <ol>
          {steps.map(({ key, Icon }) => (
            <li key={key}>
              <Icon size={25} strokeWidth={1.5} aria-hidden="true" />
              <h3>{t(`how.${key}.title`)}</h3>
              <p>{t(`how.${key}.body`)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="site-container about-people" aria-labelledby="about-people-title">
        <div className="about-people-image">
          <Image src="/images/workshop-printmaking.webp" alt={t("peopleAlt")} fill sizes="(min-width: 1440px) 580px, (min-width: 768px) 43vw, 94vw" />
        </div>
        <div className="about-people-copy">
          <h2 id="about-people-title">{t("peopleTitle")}</h2>
          <div>
            <h3>{t("learner.title")}</h3>
            <p>{t("learner.body")}</p>
            <Link className="section-link" href={routes.workshops}>{t("workshops")}<ArrowRight size={16} className="button-arrow" aria-hidden="true" /></Link>
          </div>
          <div>
            <h3>{t("instructor.title")}</h3>
            <p>{t("instructor.body")}</p>
            <Link className="section-link" href={routes.contact}>{t("teach")}<ArrowRight size={16} className="button-arrow" aria-hidden="true" /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
