import { ArrowRight, CalendarDays, Check, ChevronRight, Flag, MapPin, Plus, Video } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import type messages from "../../../../../messages/az.json";
import { CourseApplicationProvider, CourseApplyButton } from "@/components/courses/course-application";
import { CourseGallery } from "@/components/courses/course-gallery";
import { CourseShare } from "@/components/courses/course-share";
import { CourseCard } from "@/components/home/course-card";
import { FavoriteButton } from "@/components/home/favorite-button";
import { routes } from "@/config/routes";
import { getCourseDetails } from "@/data/course-details";
import { getTrainingFormat } from "@/data/explore";
import { getPathname, Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { workshopStart, workshopTimeZone } from "@/lib/workshop-calendar";

type PageProps = { params: Promise<{ locale: string; slug: string }> };

async function resolveCourse(params: PageProps["params"]) {
  const { locale, slug } = await params;
  const details = getCourseDetails(slug);
  if (!hasLocale(routing.locales, locale) || !details) notFound();
  return { locale, slug, details };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, details: { course } } = await resolveCourse(params);
  const [catalog, content] = await Promise.all([
    getTranslations({ locale, namespace: "Courses" }),
    getTranslations({ locale, namespace: "CourseDetails.content" }),
  ]);
  const title = `${catalog(course.id)} — LearnCraft`;
  const description = content(`${course.id}.summary`);
  return {
    title, description,
    openGraph: { title, description, locale: locale === "az" ? "az_AZ" : "en", type: "website" },
  };
}

function DetailSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section className="course-detail-section" aria-labelledby={id}><h2 id={id}>{title}</h2>{children}</section>;
}

export default async function CourseDetailsPage({ params }: PageProps) {
  const { locale, slug, details } = await resolveCourse(params);
  setRequestLocale(locale);
  const { course, category, instructor, profileSlug, venue, places, related } = details;
  const [t, catalog, categories, explore, nav, formatter, instructorLabels] = await Promise.all([
    getTranslations("CourseDetails"), getTranslations("Courses"), getTranslations("CategoryDirectory.categories"),
    getTranslations("Explore"), getTranslations("Navigation"), getFormatter(), getTranslations("Instructors"),
  ]);

  const title = catalog(course.id);
  const content = (key: keyof typeof messages["CourseDetails"]["content"]["pottery"]) => t(`content.${course.id}.${key}`);
  const coursePath = getPathname({ locale, href: `${routes.courses}/${slug}` });
  const signInHref = getPathname({ locale, href: { pathname: routes.signIn, query: { returnTo: coursePath } } });
  const categoryPath = `${routes.categories}/${category.slug}`;
  const start = workshopStart(course.startsAt, details.sessionTime);
  const startLabel = formatter.dateTime(start, { dateStyle: "long", timeZone: workshopTimeZone });
  const weekday = formatter.dateTime(start, { weekday: "long", timeZone: workshopTimeZone });
  const time = formatter.dateTime(start, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: workshopTimeZone });
  const isOnline = course.location === "online";
  const format = explore(getTrainingFormat(course));
  const level = catalog(course.level);
  const duration = catalog("duration", { weeks: course.weeks });
  const location = isOnline ? format : [catalog(course.location), venue].filter(Boolean).join(" · ");
  const price = course.priceAzn === 0 ? catalog("free") : catalog("price", { amount: course.priceAzn });
  const LocationIcon = isOnline ? Video : MapPin;
  const facts = [
    [t("format"), format], [t("level"), level], [t("duration"), duration],
    [t("start"), <time key="start" dateTime={course.startsAt}>{startLabel}</time>],
    [t("language"), formatter.list(course.languages.map((language) => explore(`language.${language}`)))],
    [t("location"), location],
  ] as const;

  return (
    <div className="course-detail-page">
      <CourseApplicationProvider key={coursePath} signInHref={signInHref}>
        <header className="course-detail-intro">
          <div className="site-container">
            <nav aria-label={t("breadcrumb")} className="course-breadcrumb">
              <ol>
                <li><Link href={routes.home}>{nav("home")}</Link></li>
                <li><ChevronRight size={14} aria-hidden="true" /><Link href={routes.explore}>{nav("explore")}</Link></li>
                <li><ChevronRight size={14} aria-hidden="true" /><span aria-current="page">{title}</span></li>
              </ol>
            </nav>
            <div className="course-topic">
              <Link href={categoryPath}>{categories(`${category.id}.name`)}</Link>
              <ChevronRight size={13} aria-hidden="true" />
              <Link href={{ pathname: categoryPath, query: { subcategory: course.subcategory } }}>{explore(`subcategories.${course.subcategory}`)}</Link>
            </div>
            <h1>{title}</h1>
            <p>{content("summary")}</p>
          </div>
        </header>

        <div className="site-container course-detail-layout">
          <CourseGallery photos={[
            { src: course.image, alt: content("coverAlt") },
            { src: details.secondaryImage, alt: content("detailAlt") },
          ]} />
          <aside className="course-application-card" aria-label={t("apply")}>
            <p className="course-detail-sample">{t("sample")}</p>
            <p className="course-detail-price">{price}</p>
            <dl className="course-facts">
              {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
              {places !== undefined && <div><dt>{t("samplePlaces")}</dt><dd>{t("availability", { count: places })}</dd></div>}
            </dl>
            <div className="course-desktop-apply"><CourseApplyButton /></div>
            <div className="course-actions">
              <FavoriteButton title={title} />
              <CourseShare path={coursePath} title={title} />
              <Link className="course-report" href={{ pathname: routes.report, query: { type: "course", slug, returnTo: coursePath } }}><Flag size={14} aria-hidden="true" />{t("report")}</Link>
            </div>
          </aside>

          <div className="course-detail-body">
            <DetailSection id="course-overview" title={t("overview")}><p>{content("overview")}</p></DetailSection>
            <DetailSection id="course-outcomes" title={t("outcomes")}>
              <ul className="course-outcomes">
                {(["outcomeOne", "outcomeTwo"] as const).map((outcome) => <li key={outcome}><Check size={17} aria-hidden="true" />{content(outcome)}</li>)}
              </ul>
            </DetailSection>
            <DetailSection id="course-curriculum" title={t("curriculum")}>
              {(["One", "Two"] as const).map((module, index) => (
                <details key={module} className="course-module">
                  <summary><span aria-hidden="true">{formatter.number(index + 1, { minimumIntegerDigits: 2 })}</span>{content(`module${module}`)}<Plus size={17} aria-hidden="true" /></summary>
                  <p>{content(`module${module}Description`)}</p>
                </details>
              ))}
            </DetailSection>
            <div className="course-detail-pair">
              <DetailSection id="course-audience" title={t("audience")}><p>{content("audience")}</p></DetailSection>
              <DetailSection id="course-prerequisites" title={t("prerequisites")}><p>{content("prerequisites")}</p></DetailSection>
            </div>
            <DetailSection id="course-materials" title={t("materials")}>
              <dl className="course-materials">
                <div><dt>{t("bring")}</dt><dd>{content("bring")}</dd></div>
                <div><dt>{t("provided")}</dt><dd>{content("provided")}</dd></div>
              </dl>
            </DetailSection>
            <div className="course-detail-pair">
              <DetailSection id="course-schedule" title={t("schedule")}>
                <p className="course-detail-note"><CalendarDays size={18} aria-hidden="true" /><time dateTime={start.toISOString()}>{startLabel}</time></p>
                <p>{t("scheduleLine", { weekday, time, minutes: details.minutes })}</p>
              </DetailSection>
              <DetailSection id="course-location" title={t("location")}>
                <p className="course-detail-note"><LocationIcon size={18} aria-hidden="true" />{location}</p>
                {isOnline && <p>{t("onlineLocation")}</p>}
              </DetailSection>
            </div>
            <DetailSection id="course-instructor" title={t(course.instructorType === "center" ? "center" : "instructor")}>
              <div className="course-detail-instructor">
                {instructor && <div className="course-detail-portrait"><Image src={instructor.portrait} alt="" fill sizes="88px" /></div>}
                <div>
                  <h3>{course.instructor}</h3>
                  <p>{instructor ? instructorLabels(instructor.id) : categories(`${category.id}.name`)}</p>
                  {profileSlug && <Link className="section-link" href={`${routes.instructors}/${profileSlug}`}>{t("profile")}<ArrowRight size={16} className="button-arrow" aria-hidden="true" /></Link>}
                </div>
              </div>
            </DetailSection>
          </div>
        </div>

        <section className="site-container course-related" aria-labelledby="course-related-heading">
          <h2 id="course-related-heading">{t("related")}</h2>
          {related.length > 0 ? <ul>{related.map((item) => <li key={item.id}><CourseCard course={item} sizes="(min-width: 1200px) 385px, (min-width: 560px) 46vw, 94vw" /></li>)}</ul> : <p>{t("relatedEmpty")}</p>}
        </section>
        <div className="course-mobile-bar">
          <strong>{price}</strong><CourseApplyButton />
        </div>
      </CourseApplicationProvider>
    </div>
  );
}
