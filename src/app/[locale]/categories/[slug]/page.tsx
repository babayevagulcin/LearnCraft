import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { DirectoryCard } from "@/components/categories/directory-card";
import { ExploreSort } from "@/components/explore/explore-controls";
import { CourseCard } from "@/components/home/course-card";
import { InstructorCard } from "@/components/home/instructors";
import { WorkshopCard } from "@/components/home/workshops";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { ScrollRevealObserver } from "@/components/ui/scroll-reveal-observer";
import { routes } from "@/config/routes";
import { findCategoryBySlug, getCategoryDetails } from "@/data/category-details";
import { getPathname, Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { exploreHref, exploreParams, parseExploreQuery, sortListings, type RawExploreQuery } from "@/lib/explore-query";
import { catalogCategory, catalogInstructors, catalogReference, courseView, developmentCatalog, developmentCatalogEnabled, workshopViews } from "@/lib/supabase/catalog-runtime";
import "@/components/ui/scroll-reveal.css";
import "@/components/home/home-editorial.css";
import "../categories.css";
import "./category-detail.css";

type DetailProps = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<RawExploreQuery>;
};
const pageSize = 4;

export async function generateMetadata({ params }: Pick<DetailProps, "params">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const category = developmentCatalogEnabled() ? await catalogCategory(slug, locale) : findCategoryBySlug(slug);
  if (!category) notFound();
  const t = await getTranslations({ locale, namespace: "CategoryDirectory.categories" });
  const title = `${"name" in category ? category.name : t(`${category.id}.name`)} — LearnCraft`;
  const description = "description" in category ? category.description : t(`${category.id}.description`);

  return { title, description, openGraph: { title, description, locale: locale === "az" ? "az_AZ" : "en", type: "website" } };
}

export default async function CategoryDetailsPage({ params, searchParams }: DetailProps) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const category = developmentCatalogEnabled() ? await catalogCategory(slug, locale) : findCategoryBySlug(slug);
  if (!category) notFound();
  setRequestLocale(locale);

  const raw = await searchParams;
  const query = parseExploreQuery(raw);
  const live = "name" in category;
  const selected = live ? category.subcategories.find(({ id }) => id === raw.subcategory)?.id
    : category.subcategories.find((id) => id === query.subcategory);
  const pathname = `${routes.categories}/${category.slug}`;
  const today = new Date().toISOString().slice(0, 10);
  const data = live ? await (async () => {
    const [repository, reference] = await Promise.all([developmentCatalog(), catalogReference(locale)]);
    const scope = { locale, category: slug } as const;
    const now = new Date();
    const [results, program, instructors, counts] = await Promise.all([
      repository.browse({ ...scope, kind: "course", subcategory: selected, sort: query.sort, limit: pageSize, offset: (query.page - 1) * pageSize }),
      repository.browse({ ...scope, kind: "workshop", startsFrom: now.toISOString(), sort: "soonest", limit: 4 }),
      catalogInstructors(repository, reference, locale, { category: category.id, limit: 8 }),
      repository.categoryCounts(),
    ]);
    const countById = new Map(counts.map((item) => [item.category_id, item.total]));
    return {
      visibleListings: await Promise.all(results.listings.map((row) => courseView(row, reference))),
      matchingCount: results.total, courseCount: countById.get(category.id) ?? 0,
      workshops: await workshopViews(program.listings, reference, now), workshopCount: program.total, instructors,
      related: reference.categories.filter((item) => item.id !== category.id).slice(0, 3)
        .map((item) => ({ category: item, count: countById.get(item.id) ?? 0 })),
    };
  })() : (() => {
    const fixture = getCategoryDetails(category, today);
    const matching = selected ? fixture.listings.filter((item) => item.subcategory === selected) : fixture.listings;
    const ordered = sortListings(matching, query.sort, today);
    return {
      ...fixture, visibleListings: ordered.slice((query.page - 1) * pageSize, query.page * pageSize),
      matchingCount: ordered.length, courseCount: fixture.listings.length, workshopCount: fixture.workshops.length,
    };
  })();
  const { visibleListings, matchingCount, courseCount, workshopCount, workshops, instructors, related } = data;
  const pageCount = Math.max(1, Math.ceil(matchingCount / pageSize));
  const page = Math.min(query.page, pageCount);

  function categoryHref(subcategory = selected, targetPage = 1) {
    return { pathname, query: exploreParams({ sort: query.sort, subcategory, page: targetPage }) };
  }

  const allHref = { pathname, query: exploreParams({ sort: query.sort, page: 1 }) };
  if (query.page !== page || (raw.subcategory && !selected)) {
    redirect(getPathname({ locale, href: categoryHref(selected, page) }));
  }

  const [t, directory, nav, children] = await Promise.all([
    getTranslations("CategoryDetails"),
    getTranslations("CategoryDirectory.categories"),
    getTranslations("Navigation"),
    getTranslations("Explore.subcategories"),
  ]);
  const name = live ? category.name : directory(`${category.id}.name`);
  const options = live ? category.subcategories : category.subcategories.map((id) => ({ id, name: children(id) }));
  const browseHref = exploreHref({ category: category.slug, subcategory: selected, sort: query.sort, page: 1 });

  return (
    <div className="category-detail">
      <header className="category-detail-intro">
        <div className="site-container">
          <nav aria-label={t("breadcrumb")} className="category-detail-breadcrumb">
            <ol>
              <li><Link href={routes.home}>{nav("home")}</Link></li>
              <li><ChevronRight size={15} aria-hidden="true" /><Link href={routes.categories}>{nav("categories")}</Link></li>
              <li><ChevronRight size={15} aria-hidden="true" /><span aria-current="page">{name}</span></li>
            </ol>
          </nav>
          <div className="category-detail-hero">
            <div className="category-detail-hero-copy">
              <h1>{name}</h1>
              <p>{live ? category.description : directory(`${category.id}.description`)}</p>
              <ul className="category-detail-counts">
                <li>{t("sampleCourses", { count: courseCount })}</li>
                <li>{t("sampleWorkshops", { count: workshopCount })}</li>
              </ul>
            </div>
            <div className="category-detail-cover">
              <Image src={category.image} alt="" fill preload sizes="(min-width: 1440px) 640px, (min-width: 820px) 46vw, 94vw" />
            </div>
          </div>
        </div>
      </header>

      <div className="site-container category-detail-content">
        <section className="category-detail-training" aria-labelledby="category-training-title">
          <div className="category-detail-heading">
            <h2 id="category-training-title">{t("training")}</h2>
            <p>{t("results", { count: matchingCount })}</p>
          </div>
          <div className="category-detail-controls">
            <nav aria-label={t("subcategoryNavigation")} className="category-detail-subcategories">
              <ul>
                <li><Link href={allHref} scroll={false} aria-current={selected ? undefined : "true"}>{t("allSubcategories")}</Link></li>
                {options.map(({ id, name: label }) => (
                  <li key={id}>
                    <Link href={categoryHref(id)} scroll={false} aria-current={selected === id ? "true" : undefined}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            {courseCount > 0 && (
              <form action={getPathname({ locale, href: pathname })} className="category-detail-sort" method="get">
                {selected && <input type="hidden" name="subcategory" value={selected} />}
                <ExploreSort key={query.sort} value={query.sort} />
              </form>
            )}
          </div>

          {visibleListings.length > 0 ? (
            <ul className="category-detail-courses">
              {visibleListings.map((course) => (
                <li key={course.slug}>
                  <CourseCard course={course} sizes="(min-width: 1440px) 622px, (min-width: 670px) 46vw, 94vw" />
                </li>
              ))}
            </ul>
          ) : (
            <div className="category-detail-state">
              <h3>{t(courseCount ? "emptyTraining" : "emptyCategory")}</h3>
              <p>{t(courseCount ? "emptyTrainingDescription" : "emptyCategoryDescription")}</p>
              <Link className="button button-outline" href={courseCount && selected ? allHref : routes.explore} scroll={!(courseCount && selected)}>
                {courseCount && selected ? t("allSubcategories") : nav("explore")}
              </Link>
            </div>
          )}

          {pageCount > 1 && (
            <nav className="category-detail-pagination" aria-label={t("pagination")}>
              {page > 1 && <Link href={categoryHref(selected, page - 1)} scroll={false}><ChevronLeft size={16} aria-hidden="true" />{t("previous")}</Link>}
              <span aria-current="page">{t("page", { page })}</span>
              {page < pageCount && <Link href={categoryHref(selected, page + 1)} scroll={false}>{t("next")}<ChevronRight size={16} aria-hidden="true" /></Link>}
            </nav>
          )}
        </section>

        <section className="category-detail-band" aria-labelledby="category-workshops-title">
          <div className="category-detail-heading">
            <h2 id="category-workshops-title">{t("workshops")}</h2>
            {workshopCount > 0 && <p>{t("sampleWorkshops", { count: workshopCount })}</p>}
          </div>
          {workshops.length ? (
            <ul className="workshop-list">
              {workshops.map((workshop) => (
                <li key={workshop.id}><WorkshopCard workshop={workshop} href={`${routes.workshops}/${workshop.slug}`} /></li>
              ))}
            </ul>
          ) : <p className="category-detail-note">{t("emptyWorkshops")}</p>}
        </section>

        <section className="category-detail-band" aria-labelledby="category-instructors-title">
          <div className="category-detail-heading">
            <h2 id="category-instructors-title">{t("instructors")}</h2>
          </div>
          {instructors.length ? (
            <ul className="category-detail-instructors">
              {instructors.map((instructor) => (
                <li key={instructor.id}><InstructorCard instructor={instructor} href={`${routes.instructors}/${instructor.slug}`} /></li>
              ))}
            </ul>
          ) : <p className="category-detail-note">{t("emptyInstructors")}</p>}
        </section>

        {related.length > 0 && (
          <ScrollReveal as="section" className="category-detail-band" aria-labelledby="category-related-title" distance={20}>
            <div className="category-detail-heading">
              <h2 id="category-related-title">{t("related")}</h2>
            </div>
            <ul className="directory-collection">
              {related.map(({ category: item, count }) => (
                <li key={item.id}><DirectoryCard category={item} count={count} layout="collection" /></li>
              ))}
            </ul>
          </ScrollReveal>
        )}

        <section className="directory-cta" aria-labelledby="category-detail-cta-title">
          <div>
            <h2 id="category-detail-cta-title">{t("ctaTitle")}</h2>
            <p>{t("ctaDescription")}</p>
          </div>
          <Link href={browseHref} className="button button-cta">
            {t("ctaAction")} <ArrowRight className="button-arrow" size={17} aria-hidden="true" />
          </Link>
        </section>
      </div>
      <ScrollRevealObserver selector=".category-detail [data-scroll-reveal], .site-footer [data-scroll-reveal]" />
    </div>
  );
}
