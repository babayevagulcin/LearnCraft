import { ArrowRight, CalendarDays, Check, ChevronRight, Flag, MapPin, Plus, Video } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getFormatter, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { courseLanguages } from "@/data/explore";
import { listingDetail } from "@/lib/listing-detail";
import { CourseApplicationProvider, CourseApplyButton } from "@/components/courses/course-application";
import { CourseGallery } from "@/components/courses/course-gallery";
import { CourseShare } from "@/components/courses/course-share";
import { CourseCard } from "@/components/home/course-card";
import { FavoriteButton } from "@/components/home/favorite-button";
import { routes } from "@/config/routes";

import { getPathname, Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { workshopTimeZone } from "@/lib/workshop-calendar";

export type ListingPageProps = { params: Promise<{ locale: string; slug: string }> };
type Kind = "course" | "workshop";

async function resolveListing(params: ListingPageProps["params"], kind: Kind) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const details = await listingDetail(kind, slug, locale);
  if (!details) notFound();
  return { locale, slug, details };
}

export async function listingMetadata({ params }: ListingPageProps, kind: Kind): Promise<Metadata> {
  const { locale, details } = await resolveListing(params, kind);
  const title = `${details.title} — LearnCraft`;
  const description = details.summary;
  return {
    title, description,
    openGraph: { title, description, locale: locale === "az" ? "az_AZ" : "en", type: "website" },
  };
}

function DetailSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section className="course-detail-section" aria-labelledby={id}><h2 id={id}>{title}</h2>{children}</section>;
}

export async function renderListingPage({ params }: ListingPageProps, kind: Kind) {
  const { locale, slug, details } = await resolveListing(params, kind);
  setRequestLocale(locale);
  const { title, instructor, places, related, schedule, subcategory } = details;
  const [t, catalog, explore, nav, formatter, workshop, runtime] = await Promise.all([
    getTranslations("CourseDetails"), getTranslations("Courses"), getTranslations("Explore"),
    getTranslations("Navigation"), getFormatter(), getTranslations("WorkshopEvents"), getTranslations("CatalogRuntime"),
  ]);
  const isWorkshop = kind === "workshop";
  const applyLabel = isWorkshop ? runtime("applyWorkshop") : t("apply");
  const coursePath = getPathname({ locale, href: `${isWorkshop ? routes.workshops : routes.courses}/${slug}` });
  const signInHref = getPathname({ locale, href: { pathname: routes.signIn, query: { returnTo: coursePath } } });
  const categoryPath = `${routes.categories}/${details.categorySlug}`;
  const start = schedule[0]?.starts;
  const acceptingApplications = Boolean(details.listingId) && places !== 0
    && (!isWorkshop || Boolean(start)) && (!start || start.getTime() > Date.now());
  const isOnline = details.format === "liveOnline";
  const format = explore(details.format);
  const location = isOnline ? format : details.location;
  const duration = isWorkshop ? (schedule[0] ? workshop("durationMinutes", { count: schedule[0].minutes }) : null)
    : catalog("duration", { weeks: details.weeks ?? 0 });
  const price = details.priceAzn === 0 ? catalog("free") : catalog("price", { amount: details.priceAzn });
  const LocationIcon = isOnline ? Video : MapPin;
  const languages = courseLanguages.filter((language) => details.languages.includes(language));
  const dateLabel = (date: Date) => formatter.dateTime(date, { dateStyle: "long", timeZone: workshopTimeZone });
  const facts = [
    [t("format"), format], [t("level"), catalog(details.level)], [t("duration"), duration],
    [t("start"), start && <time key="start" dateTime={start.toISOString()}>{dateLabel(start)}</time>],
    [t("language"), formatter.list(languages.map((language) => explore(`language.${language}`)))],
    [t("location"), location],
  ] as const;

  return (
    <div className="course-detail-page">
      <CourseApplicationProvider key={coursePath} signInHref={signInHref} label={applyLabel}
        listingId={details.listingId} acceptingApplications={acceptingApplications}>
        <header className="course-detail-intro">
          <div className="site-container">
            <nav aria-label={t("breadcrumb")} className="course-breadcrumb">
              <ol>
                <li><Link href={routes.home}>{nav("home")}</Link></li>
                <li><ChevronRight size={14} aria-hidden="true" /><Link href={isWorkshop ? routes.workshops : routes.explore}>{nav(isWorkshop ? "workshops" : "explore")}</Link></li>
                <li><ChevronRight size={14} aria-hidden="true" /><span aria-current="page">{title}</span></li>
              </ol>
            </nav>
            <div className="course-topic">
              <Link href={categoryPath}>{details.categoryName}</Link>
              {subcategory && <>
                <ChevronRight size={13} aria-hidden="true" />
                <Link href={{ pathname: categoryPath, query: { subcategory: subcategory.id } }}>{subcategory.name}</Link>
              </>}
            </div>
            <h1>{title}</h1>
            <p>{details.summary}</p>
          </div>
        </header>

        <div className="site-container course-detail-layout">
          <CourseGallery photos={details.photos} />
          <aside className="course-application-card" aria-label={applyLabel}>
            <p className="course-detail-sample">{t("sample")}</p>
            <p className="course-detail-price">{price}</p>
            <dl className="course-facts">
              {facts.map(([label, value]) => value && <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
              {places != null && <div><dt>{t("samplePlaces")}</dt><dd>{t("availability", { count: places })}</dd></div>}
            </dl>
            <div className="course-desktop-apply"><CourseApplyButton label={applyLabel} /></div>
            <div className="course-actions">
              <FavoriteButton title={title} listingId={details.listingId} />
              <CourseShare path={coursePath} title={title} />
              <Link className="course-report" href={{ pathname: routes.report, query: { type: kind, slug, returnTo: coursePath } }}><Flag size={14} aria-hidden="true" />{t("report")}</Link>
            </div>
          </aside>

          <div className="course-detail-body">
            <DetailSection id="course-overview" title={t("overview")}><p>{details.overview}</p></DetailSection>
            {details.outcomes.length > 0 && <DetailSection id="course-outcomes" title={t("outcomes")}>
              <ul className="course-outcomes">
                {details.outcomes.map((outcome) => <li key={outcome}><Check size={17} aria-hidden="true" />{outcome}</li>)}
              </ul>
            </DetailSection>}
            {details.modules.length > 0 && <DetailSection id="course-curriculum" title={t("curriculum")}>
              {details.modules.map((module, index) => (
                <details key={`${module.title}-${index}`} className="course-module">
                  <summary><span aria-hidden="true">{formatter.number(index + 1, { minimumIntegerDigits: 2 })}</span>{module.title}<Plus size={17} aria-hidden="true" /></summary>
                  <p>{module.description}</p>
                </details>
              ))}
            </DetailSection>}
            <div className="course-detail-pair">
              {details.audience && <DetailSection id="course-audience" title={t("audience")}><p>{details.audience}</p></DetailSection>}
              {details.prerequisites && <DetailSection id="course-prerequisites" title={t("prerequisites")}><p>{details.prerequisites}</p></DetailSection>}
            </div>
            {(details.materials || details.equipment) && <DetailSection id="course-materials" title={t("materials")}>
              <dl className="course-materials">
                {details.materials && <div><dt>{t("bring")}</dt><dd>{details.materials}</dd></div>}
                {details.equipment && <div><dt>{t("provided")}</dt><dd>{details.equipment}</dd></div>}
              </dl>
            </DetailSection>}
            <div className="course-detail-pair">
              <DetailSection id="course-schedule" title={t("schedule")}>
                {schedule.length ? <ul className="course-session-list">{schedule.map(({ starts, minutes }) => {
                  const weekday = formatter.dateTime(starts, { weekday: "long", timeZone: workshopTimeZone });
                  const time = formatter.dateTime(starts, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: workshopTimeZone });
                  return <li key={starts.toISOString()}>
                    <p className="course-detail-note"><CalendarDays size={18} aria-hidden="true" /><time dateTime={starts.toISOString()}>{dateLabel(starts)}</time></p>
                    <p>{t("scheduleLine", { weekday, time, minutes })}</p>
                  </li>;
                })}</ul> : <p>{runtime("noSchedule")}</p>}
              </DetailSection>
              <DetailSection id="course-location" title={t("location")}>
                <p className="course-detail-note"><LocationIcon size={18} aria-hidden="true" />{location}</p>
                {isOnline && <p>{t("onlineLocation")}</p>}
              </DetailSection>
            </div>
            <DetailSection id="course-instructor" title={t(instructor.center ? "center" : "instructor")}>
              <div className="course-detail-instructor">
                {instructor.portrait && <div className="course-detail-portrait"><Image src={instructor.portrait} alt="" fill sizes="88px" /></div>}
                <div>
                  <h3>{instructor.name}</h3>
                  <p>{instructor.bio}</p>
                  {instructor.slug && <Link className="section-link" href={`${routes.instructors}/${instructor.slug}`}>{t("profile")}<ArrowRight size={16} className="button-arrow" aria-hidden="true" /></Link>}
                </div>
              </div>
            </DetailSection>
          </div>
        </div>

        <section className="site-container course-related" aria-labelledby="course-related-heading">
          <h2 id="course-related-heading">{isWorkshop ? nav("workshops") : t("related")}</h2>
          {related.length > 0 ? <ul>{related.map((item) => <li key={item.id}><CourseCard course={item} sizes="(min-width: 1200px) 385px, (min-width: 560px) 46vw, 94vw" /></li>)}</ul> : isWorkshop ? <Link className="section-link" href={routes.workshops}>{workshop("browseSchedule")}<ArrowRight size={17} className="button-arrow" aria-hidden="true" /></Link> : <p>{t("relatedEmpty")}</p>}
        </section>
        <div className="course-mobile-bar">
          <strong>{price}</strong><CourseApplyButton label={applyLabel} />
        </div>
      </CourseApplicationProvider>
    </div>
  );
}
