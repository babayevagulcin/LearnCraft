import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { ScrollRevealObserver } from "@/components/ui/scroll-reveal-observer";
import { WorkshopProgram } from "@/components/workshops/workshop-program";
import { workshopLabels } from "@/components/workshops/workshop-event-labels";
import { routes } from "@/config/routes";
import { getWorkshopListings, workshopOrganizer } from "@/data/workshop-events";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { matchesSearch, type RawExploreQuery } from "@/lib/explore-query";
import { filterWorkshopListings, parseWorkshopQuery, sortWorkshopListings, workshopFilterKeys, workshopsHref } from "@/lib/workshop-query";
import { catalogQueryOptions, catalogReference, developmentCatalog, developmentCatalogEnabled, workshopFilters, workshopViews } from "@/lib/supabase/catalog-runtime";
import "@/components/ui/scroll-reveal.css";
import "../workshops.css";

type WorkshopPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<RawExploreQuery>;
};

export async function generateMetadata({ params }: Pick<WorkshopPageProps, "params">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "WorkshopEvents" });
  return { title: t("metaTitle"), description: t("metaDescription") };
}

const pageSize = 6;

export default async function WorkshopsPage({ params, searchParams }: WorkshopPageProps) {
  const [{ locale }, raw] = await Promise.all([params, searchParams]);
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const now = new Date();
  if (developmentCatalogEnabled()) {
    const [repository, reference] = await Promise.all([developmentCatalog(), catalogReference(locale)]);
    const query = parseWorkshopQuery(raw, catalogQueryOptions(reference));
    const filter = workshopFilters(query, locale, now);
    const result = await repository.browse({ ...filter, limit: pageSize, offset: (query.page - 1) * pageSize });
    const pageCount = Math.max(1, Math.ceil(result.total / pageSize));
    if (query.page > pageCount) redirect(getPathname({ locale, href: workshopsHref({ ...query, page: pageCount }) }));

    const spotlight = query.view === "upcoming" && query.page === 1 && !query.q && !query.period && !workshopFilterKeys.some((key) => query[key]);
    const program = workshopFilters({ view: query.view, sort: query.sort, page: 1 }, locale, now);
    const [listings, requested, any] = await Promise.all([
      workshopViews(result.listings, reference, now),
      spotlight && query.workshop ? repository.browse({ ...program, slug: query.workshop, limit: 1 }) : null,
      result.total ? null : repository.browse({ ...program, limit: 1 }),
    ]);
    const featured = spotlight ? (requested?.listings.length
      ? (await workshopViews(requested.listings, reference, now))[0] : listings[0]) : undefined;

    return <>
      <WorkshopProgram action={getPathname({ locale, href: routes.workshops })} query={query} featured={featured}
        listings={listings} total={result.total} pageCount={pageCount} hasProgram={Boolean(result.total || any?.total)} reference={reference} />
      <ScrollRevealObserver selector=".workshop-program [data-scroll-reveal], .site-footer [data-scroll-reveal]" />
    </>;
  }

  const query = parseWorkshopQuery(raw);
  const all = getWorkshopListings(now);
  let matches = filterWorkshopListings(all, query, now);
  if (query.q) {
    const term = query.q;
    const dictionaries = await Promise.all(routing.locales.map(async (lang) => {
      const [existing, events, categories, courses, subcategories] = await Promise.all([
        getTranslations({ locale: lang, namespace: "Workshops" }),
        getTranslations({ locale: lang, namespace: "WorkshopEvents" }),
        getTranslations({ locale: lang, namespace: "CategoryDirectory.categories" }),
        getTranslations({ locale: lang, namespace: "Courses" }),
        getTranslations({ locale: lang, namespace: "Explore.subcategories" }),
      ]);
      return { existing, events, categories, courses, subcategories };
    }));
    matches = matches.filter((event) => matchesSearch([
      workshopOrganizer(event),
      event.slug.replaceAll("-", " "),
      ...dictionaries.flatMap(({ existing, events, categories, courses, subcategories }) => {
        const labels = workshopLabels(event.id, existing, events);
        return [
          labels.title, labels.description, categories(`${event.category}.name`), subcategories(event.subcategory),
          event.place.format === "liveOnline" ? courses("online") : `${courses(event.place.city)} ${event.place.venue}`,
        ];
      }),
    ].join(" "), term));
  }

  const sorted = sortWorkshopListings(matches, query.sort);
  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  if (query.page > pageCount) redirect(getPathname({ locale, href: workshopsHref({ ...query, page: pageCount }) }));
  const offset = (query.page - 1) * pageSize;
  const showSpotlight = query.view === "upcoming" && query.page === 1 && !query.q && !query.period && !workshopFilterKeys.some((key) => query[key]);
  const spotlight = showSpotlight
    ? sorted.find(({ slug }) => slug === (query.workshop ?? "ceramic-painting")) ?? sorted[0]
    : undefined;

  return (
    <>
      <WorkshopProgram action={getPathname({ locale, href: routes.workshops })} query={query} featured={spotlight}
        listings={sorted.slice(offset, offset + pageSize)} total={sorted.length} pageCount={pageCount}
        hasProgram={all.some((event) => query.view === "past" ? event.state === "completed" : event.startsAt >= now)} />
      <ScrollRevealObserver selector=".workshop-program [data-scroll-reveal], .site-footer [data-scroll-reveal]" />
    </>
  );
}
