import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { ExploreCatalog } from "@/components/explore/explore-catalog";
import { ScrollRevealObserver } from "@/components/ui/scroll-reveal-observer";
import { routes } from "@/config/routes";
import { exploreListings } from "@/data/explore";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { exploreHref, explorePageSize, matchesFilters, matchesSearch, parseExploreQuery, sortListings, type RawExploreQuery } from "@/lib/explore-query";
import { catalogQueryOptions, catalogReference, courseFilters, courseView, developmentCatalog, developmentCatalogEnabled } from "@/lib/supabase/catalog-runtime";
import "@/components/ui/scroll-reveal.css";
import "./explore.css";

type ExploreProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<RawExploreQuery>;
};

export async function generateMetadata({ params }: Pick<ExploreProps, "params">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const [t, nav] = await Promise.all([
    getTranslations({ locale, namespace: "Explore" }),
    getTranslations({ locale, namespace: "Navigation" }),
  ]);
  return { title: `${nav("explore")} — LearnCraft`, description: t("description") };
}

export default async function ExplorePage({ params, searchParams }: ExploreProps) {
  const [{ locale }, rawQuery] = await Promise.all([params, searchParams]);
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  if (developmentCatalogEnabled()) {
    const [repository, reference] = await Promise.all([developmentCatalog(), catalogReference(locale)]);
    const query = parseExploreQuery(rawQuery, catalogQueryOptions(reference));
    const filter = courseFilters(query, locale);
    const result = await repository.browse({ ...filter, limit: explorePageSize, offset: (query.page - 1) * explorePageSize });
    const pageCount = Math.max(1, Math.ceil(result.total / explorePageSize));
    if (query.page > pageCount) redirect(getPathname({ locale, href: exploreHref({ ...query, page: pageCount }) }));
    const [listings, unfiltered] = await Promise.all([
      Promise.all(result.listings.map((row) => courseView(row, reference))),
      query.q && !result.total ? repository.browse({ locale, kind: "course", query: query.q, limit: 1 }) : null,
    ]);

    return <>
      <ExploreCatalog action={getPathname({ locale, href: routes.explore })} query={query} listings={listings}
        total={result.total} pageCount={pageCount} searchHasMatches={Boolean(result.total || unfiltered?.total)} reference={reference} />
      <ScrollRevealObserver selector=".site-footer [data-scroll-reveal]" />
    </>;
  }

  const query = parseExploreQuery(rawQuery);
  let matches = exploreListings;
  if (query.q) {
    const term = query.q;
    const labels = await Promise.all(routing.locales.map(async (language) => {
      const [course, category, explore] = await Promise.all([
        getTranslations({ locale: language, namespace: "Courses" }),
        getTranslations({ locale: language, namespace: "Categories" }),
        getTranslations({ locale: language, namespace: "Explore" }),
      ]);
      return { course, category, explore };
    }));
    matches = exploreListings.filter((listing) => matchesSearch([
      listing.instructor,
      listing.slug.replaceAll("-", " "),
      ...labels.flatMap(({ course, category, explore }) => [
        course(listing.id),
        course(listing.location),
        category(listing.category),
        explore(`subcategories.${listing.subcategory}`),
      ]),
    ].join(" "), term));
  }

  const today = new Date().toISOString().slice(0, 10);
  const results = sortListings(matches.filter((listing) => matchesFilters(listing, query)), query.sort, today);
  const pageCount = Math.max(1, Math.ceil(results.length / explorePageSize));
  if (query.page > pageCount) redirect(getPathname({ locale, href: exploreHref({ ...query, page: pageCount }) }));
  const offset = (query.page - 1) * explorePageSize;

  return (
    <>
      <ExploreCatalog
        action={getPathname({ locale, href: routes.explore })}
        query={query}
        listings={results.slice(offset, offset + explorePageSize)}
        total={results.length}
        pageCount={pageCount}
        searchHasMatches={matches.length > 0}
      />
      <ScrollRevealObserver selector=".site-footer [data-scroll-reveal]" />
    </>
  );
}
